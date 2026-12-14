import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  RULES_LAST_CHECKED,
  claimDeadline,
  daysLeft,
  formatDate,
  getStore,
  holidayFor,
  todayString,
} from "@/lib/stores";
import { SetupNotice } from "@/components/notices";
import { PrintButton } from "@/components/print-button";
import { ClaimMessage } from "@/components/claim-message";
import { claimFacts } from "@/lib/claim-facts";
import { claimMessage, inStoreScript } from "@/lib/claim-message";
import { aiConfigFromEnv } from "@/lib/ai-receipt";

export const metadata: Metadata = {
  title: "Proof Pack – PriceDrop Buddy™",
  robots: { index: false },
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

type Row = {
  id: string;
  store_id: string;
  store_name: string;
  product_name: string;
  product_url: string | null;
  order_number: string | null;
  sku: string | null;
  price_paid: number;
  purchase_date: string;
  window_days: number;
  status: string;
  last_price: number | null;
  last_checked_at: string | null;
  last_check_status: string | null;
  last_check_source: string | null;
};

function readPrice(value: string | string[] | undefined): number | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v) return null;
  const n = Number(v.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n > 0 && n < 100000 ? Math.round(n * 100) / 100 : null;
}

function checkedOn(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
    timeZoneName: "short",
  });
}

/**
 * Proof Pack: one printable page with everything a store asks for when you
 * claim a lower price. Print it, save it as a PDF, or show it on your phone.
 */
export default async function ProofPack(props: PageProps<"/proof/[id]">) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const { id } = await props.params;
  const search = await props.searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("purchases")
    .select(
      "id, store_id, store_name, product_name, product_url, order_number, sku, price_paid, purchase_date, window_days, status, last_price, last_checked_at, last_check_status, last_check_source",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const p = data as Row;

  const store = getStore(p.store_id);
  const deadline = claimDeadline(p.purchase_date, p.window_days, p.store_id);
  const days = daysLeft(deadline);
  const holiday = holidayFor(p.store_id, p.purchase_date);
  const usesHoliday = holiday?.claimBy === deadline;

  // Today's price: what the user typed on this page, else our last good check.
  const typed = readPrice(search.price);
  const priceRead = p.last_check_status === "ok" || p.last_check_status === "sold_out";
  const checked = priceRead && p.last_price !== null ? Number(p.last_price) : null;
  const now = typed ?? checked;
  const nowNote = typed
    ? `Price you entered on ${formatDate(todayString())}`
    : checked && p.last_checked_at
      ? `${p.last_check_source === "user" ? "You checked" : "Checked automatically"} ${checkedOn(p.last_checked_at)}`
      : null;
  const paid = Number(p.price_paid);
  const difference = now !== null && now < paid ? Math.round((paid - now) * 100) / 100 : 0;

  // The ready-to-send claim message, in three tones, from this purchase's facts.
  const facts = claimFacts(p, now);
  const messages = {
    friendly: claimMessage(facts, "friendly"),
    short: claimMessage(facts, "short"),
    firm: claimMessage(facts, "firm"),
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/dashboard#p-${p.id}`} className="font-semibold text-ink-soft hover:underline">
          ← Back to my purchases
        </Link>
        <PrintButton />
      </div>

      <article className="receipt p-6 font-receipt text-sm text-ink print:shadow-none sm:p-8">
        <header className="text-center">
          <p className="font-display text-2xl font-extrabold tracking-tight">Price adjustment request</p>
          <p className="mt-1 text-ink-soft">{store.id === "other" ? p.store_name : store.name}</p>
        </header>

        <hr className="my-5 border-t-2 border-dashed border-ink/30" />

        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <dt className="text-ink-soft">Item</dt>
          <dd className="font-semibold">{p.product_name}</dd>
          {p.sku && (
            <>
              <dt className="text-ink-soft">Item number</dt>
              <dd>{p.sku}</dd>
            </>
          )}
          <dt className="text-ink-soft">Bought</dt>
          <dd>{formatDate(p.purchase_date)}</dd>
          {p.order_number && (
            <>
              <dt className="text-ink-soft">Order / receipt</dt>
              <dd>#{p.order_number}</dd>
            </>
          )}
          {p.product_url && (
            <>
              <dt className="text-ink-soft">Product page</dt>
              <dd className="break-all">{p.product_url}</dd>
            </>
          )}
        </dl>

        <hr className="my-5 border-t-2 border-dashed border-ink/30" />

        <div className="space-y-2 text-base">
          <div className="flex items-baseline justify-between gap-4">
            <span>Price paid</span>
            <span className={difference > 0 ? "strike-static" : ""}>{money.format(paid)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span>Price today</span>
            <span className="font-semibold">{now !== null ? money.format(now) : "________"}</span>
          </div>
          {nowNote && <p className="text-right text-xs text-ink-soft">{nowNote}</p>}
          {!typed && p.last_check_status === "sold_out" && (
            <p className="text-right text-xs font-semibold text-ink">Note: this size/color was sold out online.</p>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-2 font-display text-xl font-extrabold">
            <span>Difference to refund</span>
            <span className={difference > 0 ? "text-refund" : ""}>
              {now !== null ? money.format(difference) : "________"}
            </span>
          </div>
        </div>

        <hr className="my-5 border-t-2 border-dashed border-ink/30" />

        <div className="space-y-2">
          <p>
            <span className="text-ink-soft">Claim by: </span>
            <strong>{formatDate(deadline)}</strong>{" "}
            {days >= 0 ? `(${days === 0 ? "today is the last day" : `${days} days left`})` : "(window closed)"}
          </p>
          <p>
            <span className="text-ink-soft">Policy: </span>
            {usesHoliday && holiday
              ? `${store.name} ${holiday.name}: purchases from ${formatDate(holiday.buyFrom)} to ${formatDate(holiday.buyTo)} can be adjusted until ${formatDate(holiday.claimBy)}.`
              : store.windowDays
                ? `${store.name} adjusts its own lower price within ${store.windowDays} days of purchase.`
                : `${p.window_days}-day price adjustment window.`}
          </p>
          {store.note && store.id !== "other" && <p className="text-ink-soft">{store.note}</p>}
          {(holiday?.source ?? store.policyUrl) && (
            <p className="break-all text-xs text-ink-soft">Source: {usesHoliday ? holiday?.source : store.policyUrl}</p>
          )}
        </div>

        <hr className="my-5 border-t-2 border-dashed border-ink/30" />

        <p>
          <span className="text-ink-soft">How to claim: </span>
          {store.howToClaim} Bring this page and your original receipt or order confirmation.
        </p>

        <p className="mt-6 text-center text-xs text-ink-soft">
          Prepared with PriceDrop Buddy on {formatDate(todayString())}. Store rules checked{" "}
          {formatDate(RULES_LAST_CHECKED)}. The store decides every claim.
        </p>
      </article>

      {days >= 0 && (
        <ClaimMessage
          id={p.id}
          now={now}
          messages={messages}
          script={inStoreScript(facts)}
          howToClaim={store.howToClaim}
          aiEnabled={aiConfigFromEnv(process.env) !== null}
        />
      )}

      <form method="get" className="mt-6 flex flex-wrap items-end gap-3 rounded-lg bg-paper p-4 print:hidden">
        <div className="min-w-48 flex-1">
          <label htmlFor="price" className="label">
            Price you see today on the store&apos;s site or shelf
          </label>
          <input
            id="price"
            name="price"
            inputMode="decimal"
            placeholder={checked !== null ? String(checked) : "e.g. 259.99"}
            defaultValue={typed ?? ""}
            className="input"
          />
        </div>
        <button className="btn-ghost">Update the page</button>
      </form>
    </div>
  );
}
