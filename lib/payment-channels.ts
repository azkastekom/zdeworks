export interface Channel { code: string; name: string; color: string }
export interface ChannelGroup { title: string; channels: Channel[] }

const ALL: ChannelGroup[] = [
  { title: "E-Wallet & QRIS", channels: [
    { code: "DANA", name: "DANA", color: "#118EEA" },
    { code: "QRIS", name: "QRIS", color: "#E21F26" },
    { code: "GOPAY", name: "GoPay", color: "#00AED6" },
    { code: "OVO", name: "OVO", color: "#4C3494" },
    { code: "SHOPEEPAY", name: "ShopeePay", color: "#EE4D2D" },
    { code: "LINKAJA", name: "LinkAja", color: "#E82529" },
  ] },
  { title: "Virtual Account Bank", channels: [
    { code: "BCA", name: "BCA", color: "#0060AF" },
    { code: "MANDIRI", name: "Mandiri", color: "#003D79" },
    { code: "BNI", name: "BNI", color: "#F15A23" },
    { code: "BRI", name: "BRI", color: "#00529C" },
    { code: "PERMATA", name: "Permata", color: "#6BAE3D" },
    { code: "CIMB", name: "CIMB Niaga", color: "#7E2229" },
  ] },
  { title: "Kartu & Gerai Ritel", channels: [
    { code: "VISA", name: "VISA", color: "#1A1F71" },
    { code: "MASTERCARD", name: "Mastercard", color: "#EB001B" },
    { code: "JCB", name: "JCB", color: "#0B4EA2" },
    { code: "ALFAMART", name: "Alfamart", color: "#DA251C" },
    { code: "INDOMARET", name: "Indomaret", color: "#0F4C9A" },
  ] },
];

/** Hanya channel yang aktif di akun DOKU (env PAYMENT_CHANNELS) yang ditampilkan. */
export function activeChannelGroups(): ChannelGroup[] {
  const raw = process.env.PAYMENT_CHANNELS?.trim();
  const active = raw ? new Set(raw.split(",").map((s) => s.trim().toUpperCase())) : null;
  return ALL.map((g) => ({ ...g, channels: g.channels.filter((c) => !active || active.has(c.code)) })).filter((g) => g.channels.length);
}
