export interface Contact { name: string; phone: string }
export interface ParseResult { contacts: Contact[]; invalid: string[]; duplicates: number }

export function normalizeIdPhone(raw: string) {
  let p = raw.replace(/[^\d+]/g, "");
  if (p.startsWith("+")) p = p.slice(1);
  if (p.startsWith("0")) p = "62" + p.slice(1);
  else if (p.startsWith("8")) p = "62" + p;
  return /^\d{8,15}$/.test(p) ? "+" + p : null;
}

/** Parse baris "Nama, Nomor" / "Nama;Nomor" / "Nama<TAB>Nomor" / "Nama Nomor". */
export function parseContacts(text: string): ParseResult {
  const seen = new Set<string>();
  const contacts: Contact[] = [];
  const invalid: string[] = [];
  let duplicates = 0;
  for (const line of text.split(/\r?\n/)) {
    const l = line.trim();
    if (!l) continue;
    const m = l.match(/^(.*?)[\s,;|\t]+([+\d][\d\s\-().]{6,})$/);
    const name = m?.[1]?.replace(/[,;|]+$/, "").trim();
    const phone = m?.[2] ? normalizeIdPhone(m[2]) : null;
    if (!name || !phone) { invalid.push(l); continue; }
    if (seen.has(phone)) { duplicates++; continue; }
    seen.add(phone);
    contacts.push({ name, phone });
  }
  return { contacts, invalid, duplicates };
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\;");

export const toVcf = (contacts: Contact[]) =>
  contacts.map((c) => `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${esc(c.name)}\r\nN:${esc(c.name)};;;;\r\nTEL;TYPE=CELL:${c.phone}\r\nEND:VCARD`).join("\r\n") + "\r\n";
