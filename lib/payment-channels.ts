export interface Channel { code: string; name: string; logo: string }
export interface ChannelGroup { id: string; title: string; short: string; channels: Channel[] }

const c = (code: string, name: string): Channel => ({ code, name, logo: `/payments/${code.toLowerCase()}.svg` });

const ALL: ChannelGroup[] = [
  { id: "ewallet", title: "E-Wallet & QRIS", short: "E-Wallet & QRIS", channels: [
    c("DANA", "DANA"), c("QRIS", "QRIS"), c("GOPAY", "GoPay"), c("OVO", "OVO"), c("SHOPEEPAY", "ShopeePay"), c("LINKAJA", "LinkAja"),
  ] },
  { id: "va", title: "Virtual Account Bank", short: "VA Bank", channels: [
    c("BCA", "BCA"), c("MANDIRI", "Mandiri"), c("BNI", "BNI"), c("BRI", "BRI"), c("PERMATA", "Permata Bank"), c("CIMB", "CIMB Niaga"),
  ] },
  { id: "card", title: "Kartu & Gerai Ritel", short: "Kartu & Ritel", channels: [
    c("VISA", "VISA"), c("MASTERCARD", "Mastercard"), c("JCB", "JCB"), c("ALFAMART", "Alfamart"), c("INDOMARET", "Indomaret"),
  ] },
];

/** Hanya channel yang aktif di akun DOKU (env PAYMENT_CHANNELS) yang ditampilkan. */
export function activeChannelGroups(): ChannelGroup[] {
  const raw = process.env.PAYMENT_CHANNELS?.trim();
  const active = raw ? new Set(raw.split(",").map((s) => s.trim().toUpperCase())) : null;
  return ALL.map((g) => ({ ...g, channels: g.channels.filter((ch) => !active || active.has(ch.code)) })).filter((g) => g.channels.length);
}
