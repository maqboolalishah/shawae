import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderControls } from "@/components/admin/order-controls";
import { Card } from "@/components/admin/ui";
import { Photo } from "@/components/ui/photo";
import { requireAdmin } from "@/lib/auth";
import { data } from "@/lib/data";
import { dateTime, rs } from "@/lib/format";
import { describeOptions } from "@/lib/options";

export const metadata: Metadata = { title: "Order" };
const PAY = { cod: "cash on delivery", bank: "bank transfer", card: "card test, no money taken" };
export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const o = await data.adminGetOrder((await params).id);
  if (!o) notFound();
  const c = o.customer;
  const wa = c.phone.replace(/\D/g, "").replace(/^0/, "92");
  return (
    <>
      <Link href="/admin/orders" className="inline-block py-2 text-[15px] underline underline-offset-4">All orders</Link>
      <h1 className="display mb-1 text-5xl md:text-6xl">{o.number}</h1>
      <p className="mb-6">{dateTime(o.createdAt)}, {PAY[o.payment]}</p>
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Items">
          <ul className="grid gap-4">{o.items.map((i, n) => <li key={n} className="flex items-center gap-4"><span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-blush"><Photo src={i.photo} alt="" sizes="64px" /></span><span className="flex-1"><b className="block">{i.name}</b>{[i.finish, describeOptions(i.options)].filter(Boolean).join(", ")}<br />{i.qty} × {rs(i.price)}</span><b>{rs(i.qty * i.price)}</b></li>)}</ul>
          <dl className="mt-5 grid gap-1.5 border-t border-cherry/15 pt-4"><div className="flex justify-between"><dt>Subtotal</dt><dd>{rs(o.subtotal)}</dd></div>{o.discount ? <div className="flex justify-between"><dt>Code {o.promo}</dt><dd>-{rs(o.discount)}</dd></div> : null}<div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping ? rs(o.shipping) : "Free"}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{rs(o.total)}</dd></div></dl>
        </Card>
        <div className="grid gap-5">
          <Card title="Progress"><OrderControls id={o.id} status={o.status} paid={o.paid} /></Card>
          <Card title="Customer"><address className="leading-relaxed not-italic"><b>{c.name}</b><br />{c.address}<br />{c.city}<br /><a href={`tel:${c.phone}`} className="underline underline-offset-4">{c.phone}</a>{c.email ? <><br /><a href={`mailto:${c.email}`} className="underline underline-offset-4">{c.email}</a></> : null}</address>{c.notes ? <p className="mt-3 rounded-xl bg-blush p-3">{c.notes}</p> : null}<a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${c.name}, it's Shawae about your order ${o.number}.`)}`} target="_blank" rel="noreferrer" className="btn mt-4 h-12 bg-petal">Message on WhatsApp</a></Card>
        </div>
      </div>
    </>
  );
}
