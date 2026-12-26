import type { Metadata } from "next";
import { TOP } from "@/components/store/content-page";
import { notFound } from "next/navigation";
import { Photo } from "@/components/ui/photo";
import { data } from "@/lib/data";
import { date, rs } from "@/lib/format";
import { describeOptions } from "@/lib/options";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

const steps = ["new", "confirmed", "shipped", "delivered"] as const;
const names = { new: "Received", confirmed: "Confirmed", shipped: "On its way", delivered: "Delivered" };

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const [o, s] = await Promise.all([data.getOrderByToken((await params).token), data.getSettings()]);
  if (!o) notFound();
  const at = steps.indexOf(o.status as (typeof steps)[number]);
  return (
    <div className={TOP}>
      <h1 className="display text-[16vw] md:text-[10vw]">{o.status === "cancelled" ? "Cancelled" : o.status === "delivered" ? "It's yours" : o.status === "shipped" ? "On its way" : "Good choice."}</h1>
      <p className="mt-4 text-lg">Order <b>{o.number}</b>, placed {date(o.createdAt)}. Save this page, or come back through <b>Track an order</b> with your order number and phone.</p>
      {at >= 0 ? (
        <ol className="mt-10 grid grid-cols-4 gap-1.5">
          {steps.map((st, i) => <li key={st} aria-current={i === at ? "step" : undefined} className="text-sm md:text-base"><span className={`mb-2 block h-3 rounded-full ${i <= at ? "bg-cherry" : "bg-blush"}`} /><span className={i === at ? "font-semibold" : ""}>{names[st]}</span></li>)}
        </ol>
      ) : null}
      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <ul className="flex flex-col gap-4">
            {o.items.map((i, n) => <li key={n} className="flex items-center gap-4"><span className="relative size-24 shrink-0 overflow-hidden rounded-full bg-petal/60"><Photo src={i.photo} alt="" sizes="80px" /></span><span className="flex-1"><b className="block">{i.name}</b>{[i.finish, describeOptions(i.options)].filter(Boolean).join(", ")}<br />{i.qty} × {rs(i.price)}</span><b>{rs(i.price * i.qty)}</b></li>)}
          </ul>
          <dl className="mt-6 grid gap-2 border-t border-cherry/20 pt-5">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{rs(o.subtotal)}</dd></div>
            {o.discount ? <div className="flex justify-between"><dt>{o.promo}</dt><dd>-{rs(o.discount)}</dd></div> : null}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping ? rs(o.shipping) : "Free"}</dd></div>
            <div className="flex items-baseline justify-between font-semibold"><dt>Total</dt><dd className="display text-4xl">{rs(o.total)}</dd></div>
          </dl>
        </div>
        <div className="grid gap-4">
          {o.status !== "cancelled" ? (
            <section className="rounded-[2rem] bg-petal p-6 md:p-8">
              <h2 className="display text-4xl">{o.paid ? "Paid, thank you" : o.payment === "cod" ? `Have ${rs(o.total)} ready` : o.payment === "card" ? "Test order" : `Send ${rs(o.total)}`}</h2>
              {o.paid ? null : o.payment === "cod" ? <p className="mt-2">Pay the rider in cash when your order arrives.</p> : o.payment === "card" ? <p className="mt-2">Online payment isn&apos;t connected yet, so no money was taken.</p> : <><p className="mt-2 whitespace-pre-line">{s.bankDetails}</p><p className="mt-3">Use {o.number} as the reference. We ship once it lands.</p></>}
            </section>
          ) : null}
          <section className="rounded-[2rem] bg-blush p-6 md:p-8"><h2 className="display text-4xl">Going to</h2><p className="mt-2">{o.customer.name}<br />{o.customer.address}<br />{o.customer.city}</p></section>
          {s.whatsapp ? <a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hi Shawae, about order ${o.number}`)}`} className="btn bg-cherry text-milk">Ask about this order on WhatsApp</a> : null}
        </div>
      </div>
    </div>
  );
}
