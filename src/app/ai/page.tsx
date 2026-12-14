import type { Metadata } from "next";
import Link from "next/link";
import { STORES } from "@/lib/stores";

export const metadata: Metadata = {
  title: "Use PriceDrop Buddy in your AI assistant – PriceDrop Buddy™",
  description:
    "A skill for Claude, Codex, Cursor and other AI assistants: share a receipt and get every price-drop refund deadline and how to claim it.",
};

// The live Agensi listing.
const AGENSI_URL = "https://www.agensi.io/skills/pricedrop-buddy-refund-deadline-finder";
const GITHUB_URL = "https://github.com/Sandhyal09/pricedrop-buddy/tree/main/skill/pricedrop-buddy";

const STEPS = [
  { title: "Add the skill", body: "Install it from Agensi, or copy the skill folder into your assistant's skills folder." },
  { title: "Share a receipt", body: "Paste the text, attach a photo or PDF, or forward the order email to your assistant." },
  { title: "Get your deadlines", body: "Every item, the last day to claim a lower price, and the exact steps for that store." },
];

export default function AiPage() {
  const storeNames = STORES.filter((s) => s.windowDays !== null).map((s) => s.name.replace(" or ", " and "));

  return (
    <div className="mx-auto max-w-3xl">
      <p className="tag tag-open text-sm">New</p>
      <h1 className="mt-4 font-display text-5xl leading-[0.95] font-extrabold tracking-tight">
        PriceDrop Buddy, inside your AI assistant
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-ink-soft">
        A <strong className="text-ink">skill</strong> is a small set of
        instructions that teaches an AI assistant one job. This one teaches it
        to read your receipt and tell you, for every item, the last day to get
        money back if the price drops, and how to ask for it. It works in
        Claude, Codex, Cursor and other assistants that support skills.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {AGENSI_URL ? (
          <a href={AGENSI_URL} className="btn px-6 py-3 text-lg">
            Get it on Agensi
          </a>
        ) : (
          <span className="btn cursor-default px-6 py-3 text-lg opacity-80" aria-disabled="true">
            Coming soon to Agensi
          </span>
        )}
        <a href={GITHUB_URL} className="btn-ghost px-6 py-3 text-lg">
          View on GitHub
        </a>
      </div>

      {/* Example conversation */}
      <section className="mt-12" aria-labelledby="example">
        <h2 id="example" className="font-display text-3xl font-extrabold tracking-tight">
          What it looks like
        </h2>
        <div className="mt-5 space-y-4">
          <p className="ml-auto max-w-md rounded-2xl rounded-br-sm bg-ink px-4 py-3 text-paper">
            Here&apos;s my Best Buy receipt from November 20. If the prices drop, when can I still get money back?
          </p>
          <div className="receipt max-w-xl p-5 font-receipt text-sm">
            <p className="font-semibold">
              Your earliest deadline is Jan 15, 2027 (32 days left), thanks to Best Buy&apos;s Holiday Price Match
              Guarantee.
            </p>
            <table className="mt-3 w-full text-left">
              <thead className="text-ink-soft">
                <tr>
                  <th className="py-1 font-normal">Item</th>
                  <th className="py-1 font-normal">Paid</th>
                  <th className="py-1 font-normal">Claim by</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-dashed border-ink/30">
                  <td className="py-1">55&quot; 4K TV</td>
                  <td className="py-1">$449.99</td>
                  <td className="py-1">Jan 15, 2027</td>
                </tr>
                <tr className="border-t border-dashed border-ink/30">
                  <td className="py-1">Headphones</td>
                  <td className="py-1">$129.99</td>
                  <td className="py-1">Jan 15, 2027</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3">
              How to claim: check today&apos;s price on bestbuy.com, then use Best Buy&apos;s online chat or visit a
              store with your receipt.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="how">
        <h2 id="how" className="font-display text-3xl font-extrabold tracking-tight">
          How it works
        </h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t-4 border-ink pt-4">
              <span className="font-display text-5xl font-extrabold text-markdown">{i + 1}</span>
              <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 rounded-lg bg-paper p-6" aria-labelledby="covers">
        <h2 id="covers" className="text-xl font-bold">
          Stores it knows
        </h2>
        <p className="mt-2 leading-relaxed text-ink-soft">
          {storeNames.join(", ")}, with their holiday price-match windows. For any other store, tell it the number of
          days and it works out the date.
        </p>
        <p className="mt-4 leading-relaxed text-ink-soft">
          The skill works from what you share. For automatic price checks, reminder emails and Price Radar alerts,{" "}
          <Link href="/login" className="font-semibold text-ink underline">
            track your purchases here for free
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
