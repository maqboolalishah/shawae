"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { placeOrder } from "@/app/actions/store";
import { BagLines, Sums } from "./bag";
import { useShop } from "./shop-provider";
import { WhatsAppOrder } from "./whatsapp-order";

const Field = ({ label, name, optional, ...rest }: { label: string; name: string; optional?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block"><span className="mb-1.5 block font-semibold">{label}{optional ? <span className="font-normal"> (optional)</span> : null}</span><input name={name} required={!optional} className="field" {...rest} /></label>
);

export function CheckoutForm({ cod, bank, card, deliveryDays }: { cod: boolean; bank: boolean; card: boolean; deliveryDays: string }) {
  const { lines, chatLines, promo, clear, ordersOpen, settings } = useShop();
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const ways = [
    cod && ["cod", "Cash on delivery", "Pay the rider when it reaches you."],
    bank && ["bank", "Bank transfer", "You'll get the account details after ordering."],
    card && ["card", "Card, test only", "Online payment isn't connected yet. No card is asked for and no money moves."],
  ].filter((x): x is string[] => Boolean(x));

  if (done) return <p role="status" className="display text-5xl">Order placed. Opening it now.</p>;
  if (!lines.length) return <><p className="text-lg">Your bag is empty, so there&apos;s nothing to check out yet.</p><Link href="/shop" className="btn mt-6 bg-cherry text-milk">Go shopping</Link></>;
  if (!ordersOpen)
    return (
      <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <BagLines />
        <section aria-label="Order total" className="rounded-[2rem] bg-blush p-6 md:p-9"><Sums /><p className="my-5">{settings.whatsapp ? "We take orders on WhatsApp for now. Yours is already written: add your name and address, then send." : "Online orders aren't open just yet. Your bag is saved on this device, so it'll be here when they are."}</p><WhatsAppOrder lines={chatLines} className="bg-cherry text-milk" /></section>
      </div>
    );

  return (
    <form
      className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-20"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        setError("");
        start(async () => {
          const items = lines.map(({ line }) => ({ productId: line.p, finishId: line.c, ...line.o, qty: line.q }));
          const r = await placeOrder({ ...f, promo: promo.code, items }).catch(() => ({ ok: false as const, error: "We couldn't reach the shop. Check your connection and try again." }));
          if (!r.ok) {
            setError(r.error);
            router.refresh(); // show the latest stock
            return;
          }
          setDone(true);
          clear();
          router.push(`/order/${r.token}`);
        });
      }}
    >
      <div className="flex flex-col gap-12">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="display mb-5 text-5xl">Where is it going?</legend>
          <Field label="Full name" name="name" autoComplete="name" maxLength={100} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="0300 1234567" />
          <div className="sm:col-span-2"><Field label="Address" name="address" autoComplete="street-address" placeholder="House, street, area" maxLength={400} /></div>
          <Field label="City" name="city" autoComplete="address-level2" maxLength={80} />
          <Field label="Email" name="email" type="email" autoComplete="email" optional />
          <div className="sm:col-span-2"><Field label="Gift note or note for the rider" name="notes" maxLength={500} optional /></div>
        </fieldset>
        <fieldset>
          <legend className="display mb-5 text-5xl">How are you paying?</legend>
          <div className="grid gap-3">
            {ways.map(([v, t, d], i) => <label key={v} className="flex cursor-pointer items-center gap-4 rounded-3xl bg-blush p-5 transition-all duration-400 ease-melt has-checked:rounded-[2.5rem] has-checked:bg-petal"><input type="radio" name="payment" value={v} defaultChecked={i === 0} className="size-5 accent-cherry" /><span><b className="block">{t}</b>{d}</span></label>)}
          </div>
        </fieldset>
      </div>
      <section aria-label="Your order" className="rounded-[2rem] bg-blush p-5 md:p-9 lg:sticky lg:top-28">
        <BagLines />
        <div className="mt-5 border-t border-cherry/25 pt-4"><Sums delivery={`Delivery, ${deliveryDays}`} /></div>
        {error ? <p role="alert" className="mt-4 rounded-2xl bg-cherry p-4 font-semibold text-milk">{error}</p> : null}
        <button disabled={busy} className="btn mt-5 min-h-16 w-full bg-cherry text-lg text-milk hover:bg-wine">{busy ? "Placing your order" : "Place order"}</button>
        <p className="mt-3 text-[15px]">By ordering you agree to our <Link href="/terms" className="underline underline-offset-2">terms</Link>.</p>
      </section>
    </form>
  );
}
