import { beforeEach, describe, expect, it } from "vitest";
import { resetDbForTests } from "@/lib/db";
import {
  authenticate, consumePasswordReset, createPasswordReset, createUser, createUserSession, getUserById, resetUserFromToken,
  revokeSession, setUserDisabled, upsertGoogleUser, userFromSession,
} from "@/lib/users";
import { accountStats, consumeTool, listUserOrders, toolBalance } from "@/lib/account";
import { applyPaymentResult, createOrder } from "@/lib/orders";
import { safeNext } from "@/lib/auth";
import { getAdminService } from "@/lib/catalog";

beforeEach(() => {
  process.env.DATABASE_PATH = ":memory:";
  resetDbForTests();
});

const mkUser = () => createUser({ name: "Budi Santoso", email: "Budi@Mail.com", phone: "081234567890", password: "rahasia-123" });

const order = (userId: string, o: Partial<Parameters<typeof createOrder>[0]> = {}) =>
  createOrder({
    name: "Budi", email: "budi@mail.com", phone: "081234567890", serviceSlug: "convert-txt-vcf", packageId: "s",
    itemName: "Convert — 500", amount: 10000, dueMinutes: 60, userId, tool: "vcf", quota: 500, ...o,
  });

describe("customer accounts", () => {
  it("registers with normalized email/phone and hashed password", () => {
    const u = mkUser();
    expect(u.email).toBe("budi@mail.com");
    expect(u.phone).toBe("6281234567890");
    expect(u.password_hash).not.toContain("rahasia");
    expect(() => mkUser()).toThrow("EMAIL_TAKEN");
    expect(authenticate("BUDI@mail.com", "rahasia-123")?.id).toBe(u.id);
    expect(authenticate("budi@mail.com", "salah")).toBeNull();
    expect(authenticate("tidak@ada.com", "rahasia-123")).toBeNull();
  });

  it("sessions are random tokens stored hashed, revocable, blocked when disabled", () => {
    const u = mkUser();
    const { token } = createUserSession(u.id);
    expect(userFromSession(token)?.id).toBe(u.id);
    expect(userFromSession("palsu")).toBeNull();
    setUserDisabled(u.id, true);
    expect(userFromSession(token)).toBeNull();
    setUserDisabled(u.id, false);
    const s2 = createUserSession(u.id);
    revokeSession(s2.token);
    expect(userFromSession(s2.token)).toBeNull();
  });

  it("password reset tokens are single-use and log out old sessions", () => {
    const u = mkUser();
    const { token: session } = createUserSession(u.id);
    const t = createPasswordReset(u.id);
    expect(resetUserFromToken(t)?.id).toBe(u.id);
    expect(consumePasswordReset(t, "password-baru-1")?.id).toBe(u.id);
    expect(consumePasswordReset(t, "lagi-lagi-123")).toBeNull();
    expect(userFromSession(session)).toBeNull();
    expect(authenticate("budi@mail.com", "password-baru-1")).not.toBeNull();
  });

  it("Google sign-in links to an existing account by verified email", () => {
    const u = mkUser();
    expect(upsertGoogleUser({ sub: "g-1", email: "budi@mail.com", name: "Budi" }).id).toBe(u.id);
    expect(getUserById(u.id)?.google_sub).toBe("g-1");
    const fresh = upsertGoogleUser({ sub: "g-2", email: "baru@mail.com", name: "Baru" });
    expect(fresh.password_hash).toBeNull();
    expect(upsertGoogleUser({ sub: "g-2", email: "ganti@mail.com", name: "x" }).id).toBe(fresh.id);
  });

  it("only allows internal redirect targets", () => {
    expect(safeNext("/pesan/convert-txt-vcf?paket=s")).toBe("/pesan/convert-txt-vcf?paket=s");
    expect(safeNext("//evil.com")).toBe("/akun");
    expect(safeNext("https://evil.com")).toBe("/akun");
    expect(safeNext("/\\evil.com")).toBe("/akun");
  });
});

describe("dashboard & tool quota", () => {
  it("lists only the user's own orders with stats", () => {
    const a = mkUser();
    const b = createUser({ name: "Lain", email: "lain@mail.com", password: "rahasia-123" });
    const o1 = order(a.id);
    order(b.id);
    applyPaymentResult(o1.invoice_number, "PAID", 10000);
    order(a.id, { amount: 20000, quota: 2000 });
    expect(listUserOrders(a.id)).toHaveLength(2);
    expect(accountStats(a.id)).toMatchObject({ total: 2, spent: 10000, pending: 1 });
  });

  it("quota comes only from paid orders and is consumed atomically", () => {
    const u = mkUser();
    const o = order(u.id);
    expect(toolBalance(u.id, "vcf").remaining).toBe(0);
    expect(consumeTool(u.id, "vcf", 10)).toBe(false);
    applyPaymentResult(o.invoice_number, "PAID", 10000);
    expect(toolBalance(u.id, "vcf")).toMatchObject({ granted: 500, used: 0, remaining: 500 });
    expect(consumeTool(u.id, "vcf", 120, "kontak.txt")).toBe(true);
    expect(consumeTool(u.id, "vcf", 400)).toBe(false);
    expect(toolBalance(u.id, "vcf")).toMatchObject({ used: 120, remaining: 380 });
  });

  it("the VCF service is linked to the tool with per-package quota", () => {
    const s = getAdminService("convert-txt-vcf")!;
    expect(s.tool).toBe("vcf");
    expect(s.packages.map((p) => p.quota)).toEqual([500, 2000, 10000]);
  });
});
