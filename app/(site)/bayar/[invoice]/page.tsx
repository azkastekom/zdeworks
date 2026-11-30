import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaymentStatus } from "@/components/PaymentStatus";
import { getOrder } from "@/lib/orders";
import { simulationEnabled } from "@/lib/doku";

export const metadata: Metadata = { title: "Status Pembayaran", robots: { index: false } };

type Props = { params: Promise<{ invoice: string }> };

export default async function PayPage({ params }: Props) {
  const { invoice } = await params;
  const o = getOrder(decodeURIComponent(invoice));
  if (!o) notFound();
  return (
    <section className="bg-brand-50/60 py-10 sm:py-16">
      <div className="container-x">
        <PaymentStatus
          invoice={o.invoice_number}
          initialStatus={o.status}
          amount={o.amount}
          item={o.item_name}
          serviceSlug={o.service_slug}
          paymentUrl={o.payment_url}
          dueAt={o.payment_due_at}
          simulation={simulationEnabled() && !!o.payment_url?.startsWith("/bayar/")}
        />
      </div>
    </section>
  );
}
