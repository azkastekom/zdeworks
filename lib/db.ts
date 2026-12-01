import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { baseServices } from "./services";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_number TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  service_slug TEXT NOT NULL,
  package_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'IDR',
  status TEXT NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  payment_url TEXT,
  payment_due_at TEXT,
  needs_review INTEGER NOT NULL DEFAULT 0,
  paid_at TEXT,
  delivered_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);

CREATE TABLE IF NOT EXISTS payment_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER REFERENCES orders(id),
  invoice_number TEXT,
  direction TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  signature_ok INTEGER,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_payment_logs_order ON payment_logs(order_id);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS promos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('floating','popup')),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_path TEXT,
  link_url TEXT,
  cta_label TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  starts_at TEXT,
  ends_at TEXT,
  frequency TEXT NOT NULL DEFAULT 'session' CHECK (frequency IN ('always','session','daily','once')),
  pages TEXT NOT NULL DEFAULT 'all' CHECK (pages IN ('all','home')),
  priority INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_promos_active ON promos(is_active, kind);

CREATE TABLE IF NOT EXISTS service_overrides (
  slug TEXT PRIMARY KEY,
  is_active INTEGER NOT NULL DEFAULT 1,
  packages_json TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS services (
  slug TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_services_order ON services(sort_order);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT,
  google_sub TEXT UNIQUE,
  is_disabled INTEGER NOT NULL DEFAULT 0,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS user_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS tool_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool TEXT NOT NULL,
  units INTEGER NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_tool_usage_user ON tool_usage(user_id, tool);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`;

let instance: Database.Database | null = null;

export function db() {
  if (instance) return instance;
  const file = process.env.DATABASE_PATH || "./data/zde.db";
  if (file !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  instance = new Database(file);
  instance.pragma("journal_mode = WAL");
  instance.pragma("foreign_keys = ON");
  instance.exec(SCHEMA);
  migrate(instance);
  return instance;
}

/** Hanya untuk tes */
export function resetDbForTests() {
  instance?.close();
  instance = null;
}

/** Migrasi kolom untuk database lama (idempoten). */
function migrate(d: Database.Database) {
  const cols = (t: string) => (d.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[]).map((c) => c.name);
  if (!cols("contact_messages").includes("is_read")) d.exec("ALTER TABLE contact_messages ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0");
  const orderCols = cols("orders");
  if (!orderCols.includes("user_id")) d.exec("ALTER TABLE orders ADD COLUMN user_id TEXT");
  if (!orderCols.includes("quota")) d.exec("ALTER TABLE orders ADD COLUMN quota INTEGER");
  if (!orderCols.includes("tool")) d.exec("ALTER TABLE orders ADD COLUMN tool TEXT");
  d.exec("CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at)");
  seedServices(d);
  upgradeVcfTool(d);
}

/** Database yang sudah terisi sebelum ada fitur tool: hubungkan layanan Convert TXT→VCF ke konverter + kuota. */
function upgradeVcfTool(d: Database.Database) {
  if (d.prepare("SELECT 1 FROM settings WHERE key = 'services_tool_v1'").get()) return;
  const base = baseServices.find((s) => s.slug === "convert-txt-vcf");
  const row = d.prepare("SELECT data_json FROM services WHERE slug = 'convert-txt-vcf'").get() as { data_json: string } | undefined;
  d.transaction(() => {
    if (row && base) {
      try {
        const data = JSON.parse(row.data_json) as { tool?: string; packages?: { id: string; quota?: number }[] };
        if (!data.tool) {
          data.tool = "vcf";
          for (const p of data.packages ?? []) p.quota ??= base.packages.find((b) => b.id === p.id)?.quota;
          d.prepare("UPDATE services SET data_json = ? WHERE slug = 'convert-txt-vcf'").run(JSON.stringify(data));
        }
      } catch { /* biarkan */ }
    }
    d.prepare("INSERT INTO settings (key, value) VALUES ('services_tool_v1', '1')").run();
  })();
}

/**
 * Isi tabel `services` dari katalog bawaan saat database masih kosong (sekali saja).
 * Perubahan lama dari tabel `service_overrides` (harga/paket/status aktif) ikut dibawa.
 * Penanda `services_seeded` mencegah layanan yang sudah dihapus admin muncul lagi.
 */
function seedServices(d: Database.Database) {
  if (d.prepare("SELECT 1 FROM settings WHERE key = 'services_seeded'").get()) return;
  const old = new Map(
    (d.prepare("SELECT slug, is_active, packages_json FROM service_overrides").all() as { slug: string; is_active: number; packages_json: string | null }[])
      .map((r) => [r.slug, r]),
  );
  const ins = d.prepare("INSERT OR IGNORE INTO services (slug, data_json, is_active, sort_order) VALUES (?, ?, ?, ?)");
  d.transaction(() => {
    baseServices.forEach((s, i) => {
      const o = old.get(s.slug);
      let packages = s.packages;
      if (o?.packages_json && !s.contactOnly) {
        try {
          const p = JSON.parse(o.packages_json);
          if (Array.isArray(p) && p.length) packages = p;
        } catch { /* pakai bawaan */ }
      }
      const { slug, ...data } = { ...s, packages };
      ins.run(slug, JSON.stringify(data), o ? o.is_active : 1, (i + 1) * 10);
    });
    d.prepare("INSERT INTO settings (key, value) VALUES ('services_seeded', '1')").run();
  })();
}
