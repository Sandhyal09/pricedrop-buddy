import Link from "next/link";
import { STORES, formatDate, openHolidays } from "@/lib/stores";
import { Message, SetupNotice } from "@/components/notices";
import { HolidayBanner } from "@/components/holiday-banner";
import { ShareButton } from "@/components/share-button";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const STEPS = [
  {
    title: "Scan your receipt",
    body: "Snap the paper receipt or upload the order email. Check the items we found, then save.",
  },
  {
    title: "We count down the days",
    body: "Every store gives a different number of days to claim a lower price. We track each one, holiday windows included.",
  },
  {
    title: "Claim the difference",
    body: "When the price drops, we email you. Open your Proof Pack and ask the store for your money back.",
  },
];

const FEATURES = [
  { title: "Reads any receipt", body: "Paper receipts, photos and order emails. AI finds the store, date and every item. Photos are never stored." },
  { title: "Price checks every 6 hours", body: "Where stores allow it, a polite bot rechecks the price and emails you the moment it drops." },
  { title: "Community Price Radar", body: "When another shopper spots a lower price on the same item, you get an alert too. Anonymous." },
  { title: "Proof Pack", body: "One page with what you paid, today's price, the difference and the store's policy. Print it or show it on your phone." },
  { title: "Reminder emails", body: "One email 3 days and 1 day before a window closes. Never twice." },
  { title: "Free, private, yours", body: "No card needed. Download your data or delete your account in one step." },
];

const money0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

type Stats = { recovered: number; claims: number; tracked: number };

/** Site-wide totals from update 008. Null if the update isn't run yet or totals are too small to show. */
async function getStats(): Promise<Stats | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("public_stats");
    const row = Array.isArray(data) ? data[0] : data;
    if (error || !row) return null;
    const stats = { recovered: Number(row.recovered), claims: Number(row.claims), tracked: Number(row.tracked) };
    return stats.tracked >= 25 ? stats : null;
  } catch {
    return null;
  }
}

export default async function Home(props: PageProps<"/">) {
  const { deleted } = await props.searchParams;
  const stores = STORES.filter((s) => s.windowDays !== null);
  const stats = await getStats();

  return (
    <div>
      <SetupNotice />
      {deleted && (
        <Message info="Your account and all your purchases have been deleted. Thanks for trying PriceDrop Buddy." />
      )}
      <HolidayBanner />

      {/* Hero */}
      <section className="grid items-center gap-10 py-4 md:grid-cols-[1.1fr_0.9fr] md:py-10">
        <div>
          <h1 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-ink sm:text-6xl">
            The price dropped. Get the difference back.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
            Target, Best Buy, Macy&apos;s, Kohl&apos;s, Home Depot, Costco and
            more refund the difference when their price falls soon after you
            buy. You only get 10 to 30 days, and nobody checks.{" "}
            <strong className="text-ink">PriceDrop Buddy checks for you.</strong>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="btn px-6 py-3 text-lg">
              Start tracking free
            </Link>
            <Link href="/dashboard" className="btn-ghost px-6 py-3 text-lg">
              My purchases
            </Link>
          </div>
          <p className="mt-4 text-sm font-semibold text-ink-soft">
            Free · No card · Works on your phone
          </p>
          {stats && (
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              <div>
                <dt className="text-sm text-ink-soft">Money got back so far</dt>
                <dd className="font-display text-3xl font-extrabold text-refund">{money0.format(stats.recovered)}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-soft">Purchases tracked</dt>
                <dd className="font-display text-3xl font-extrabold">{stats.tracked.toLocaleString("en-US")}</dd>
              </div>
            </dl>
          )}
        </div>

        <ReceiptDemo />
      </section>

      {/* How it works: a real sequence, so it's numbered */}
      <section className="mt-16" aria-labelledby="how">
        <h2 id="how" className="font-display text-3xl font-extrabold tracking-tight">
          How it works
        </h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t-4 border-ink pt-4">
              <span className="font-display text-5xl font-extrabold text-markdown">
                {i + 1}
              </span>
              <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* What you get */}
      <section className="mt-16" aria-labelledby="features">
        <h2 id="features" className="font-display text-3xl font-extrabold tracking-tight">
          Everything you need to claim
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="rounded-lg border-2 border-ink/15 bg-paper p-5">
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-1 leading-relaxed text-ink-soft">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Store windows as price tags */}
      <section className="mt-16" aria-labelledby="stores">
        <h2 id="stores" className="font-display text-3xl font-extrabold tracking-tight">
          How long each store gives you
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {stores.map((s) => (
            <li key={s.id} className="flex items-start gap-4 rounded-lg bg-paper p-4">
              <span className="tag tag-open text-lg">{s.windowDays} days</span>
              <div>
                <p className="text-lg font-bold">{s.name}</p>
                <p className="text-sm leading-relaxed text-ink-soft">{s.note}</p>
                {openHolidays(s).map((h) => (
                  <p key={h.name} className="mt-1 text-sm font-bold leading-relaxed text-refund">
                    {h.name}: bought {formatDate(h.buyFrom)} to {formatDate(h.buyTo)}, claim until{" "}
                    {formatDate(h.claimBy)}.
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-ink-soft">
          Shopping somewhere else? Choose &quot;Other store&quot; and type in
          its window.
        </p>
      </section>

      {/* AI assistants */}
      <section className="mt-16 rounded-xl border-2 border-ink bg-paper p-6 sm:p-8" aria-labelledby="ai">
        <h2 id="ai" className="font-display text-3xl font-extrabold tracking-tight">
          Use it inside your AI assistant
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
          Give Claude, Codex, Cursor or another AI assistant that supports
          skills a receipt, and get every refund deadline back in seconds, with
          the same store rules this site uses.
        </p>
        <Link href="/ai" className="btn mt-5 px-5 py-2.5">
          Get the PriceDrop Buddy skill
        </Link>
      </section>

      {/* Closing call to action */}
      <section className="mt-16 rounded-xl bg-ink p-8 text-center text-paper">
        <p className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Bought something in the last 30 days?
        </p>
        <p className="mx-auto mt-2 max-w-xl text-paper/80">
          Its refund window may still be open. It takes a minute to check.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/login" className="btn border-sticker bg-sticker px-6 py-3 text-lg text-ink">
            Check my receipts
          </Link>
          <ShareButton
            text="Stores refund the difference if the price drops after you buy. PriceDrop Buddy tracks the deadlines for free:"
            className="btn-ghost px-6 py-3 text-lg"
          />
        </div>
      </section>
    </div>
  );
}

/** The signature moment: a receipt whose price drops, then a refund stamp lands. */
function ReceiptDemo() {
  return (
    <figure className="relative mx-auto mb-12 w-full max-w-sm -rotate-1">
      <div className="receipt px-6 pt-6 pb-8 font-receipt text-sm text-ink">
        <p className="text-center text-base font-semibold">TARGET</p>
        <p className="text-center text-xs text-ink-soft">Purchased 11/03/2026</p>
        <hr className="my-4 border-t-2 border-dashed border-ink/30" />
        <div className="flex items-baseline justify-between gap-4">
          <span>50-in smart TV</span>
          <span className="strike">$299.99</span>
        </div>
        <div className="new-price mt-1 flex items-baseline justify-between gap-4 font-semibold text-markdown">
          <span>Price today</span>
          <span>$259.99</span>
        </div>
        <hr className="my-4 border-t-2 border-dashed border-ink/30" />
        <div className="flex justify-between">
          <span>Claim window</span>
          <span>14 days</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Claim by</span>
          <span>Nov 17</span>
        </div>
      </div>
      <div
        className="stamp absolute -right-4 -bottom-16 grid h-28 w-28 place-items-center rounded-full border-4 border-refund bg-paper/90 text-center font-display font-extrabold text-refund"
        aria-hidden="true"
      >
        <span className="leading-none">
          <span className="block text-3xl">$40</span>
          <span className="block text-lg">back</span>
        </span>
      </div>
      <figcaption className="sr-only">
        Example: a TV bought at Target for $299.99 drops to $259.99. Claiming
        before November 17 gets $40 back.
      </figcaption>
    </figure>
  );
}
