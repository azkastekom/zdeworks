import nodemailer from "nodemailer";
import { site } from "./site";

/** Email transaksional lewat SMTP. Opsional: bila SMTP_HOST kosong, email tidak dikirim. */

export const mailEnabled = () => !!(process.env.SMTP_HOST && process.env.SMTP_FROM);

let transport: nodemailer.Transporter | null = null;
function getTransport() {
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } : undefined,
  });
  return transport;
}

export async function sendMail(to: string, subject: string, text: string) {
  if (!mailEnabled()) return false;
  try {
    await getTransport().sendMail({ from: process.env.SMTP_FROM, to, subject, text });
    return true;
  } catch (e) {
    console.error("[mail] gagal kirim:", e instanceof Error ? e.message : e);
    return false;
  }
}

export const resetMailText = (name: string, url: string) =>
  `Halo ${name},

Kami menerima permintaan untuk mengatur ulang password akun ${site.legalName} Anda.
Klik tautan berikut (berlaku 60 menit, hanya sekali pakai):

${url}

Jika Anda tidak meminta ini, abaikan email ini — password Anda tidak berubah.

— ${site.legalName}`;
