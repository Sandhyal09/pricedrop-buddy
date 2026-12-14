// Writes the message a shopper sends (or says) to claim a lower price.
// Pure functions with no imports, so plain Node can run the tests.

export type ClaimFacts = {
  storeName: string;
  productName: string;
  sku: string | null;
  orderNumber: string | null;
  purchaseDate: string; // "Nov 20, 2026"
  paid: number;
  now: number | null; // today's lower price, if known
  deadline: string; // "Jan 15, 2027"
  policyName: string | null; // e.g. "Holiday Price Match Guarantee"; null = normal price adjustment
  howToClaim: string;
};

export type Tone = "friendly" | "short" | "firm";

const money = (n: number) => `$${n.toFixed(2)}`;

/** "Best Buy's", "Macy's", "Kohl's"; "the store's" for multi-brand names. */
export function possessive(name: string): string {
  if (/ or | and |,/.test(name)) return "the store's";
  if (/'s$/i.test(name)) return name;
  if (/s$/i.test(name)) return `${name}'`;
  return `${name}'s`;
}

/** The refund: price paid minus today's price, or 0 when it isn't lower. */
export function refundAmount(paid: number, now: number | null): number {
  if (now === null || !(now > 0) || now >= paid) return 0;
  return Math.round((paid - now) * 100) / 100;
}

function itemLine(f: ClaimFacts): string {
  const bits = [f.productName];
  if (f.sku) bits.push(`(item #${f.sku})`);
  return bits.join(" ");
}

/** A message for the store's online chat or email, in one of three tones. */
export function claimMessage(f: ClaimFacts, tone: Tone = "friendly"): string {
  const diff = refundAmount(f.paid, f.now);
  const order = f.orderNumber ? `, order #${f.orderNumber}` : "";
  const priceNow = f.now !== null && diff > 0 ? money(f.now) : "[today's price]";
  const refund = diff > 0 ? money(diff) : "[the difference]";
  const policy = f.policyName ? `your ${f.policyName}` : "your price adjustment policy";

  if (tone === "short") {
    return [
      `Hi, I'd like a price adjustment.`,
      `Item: ${itemLine(f)}${order}`,
      `Bought: ${f.purchaseDate} for ${money(f.paid)}`,
      `Price now: ${priceNow}`,
      `Refund requested: ${refund}`,
      `This is within ${policy} (claim by ${f.deadline}). Thank you!`,
    ].join("\n");
  }

  if (tone === "firm") {
    return (
      `Hello, I'm requesting a price adjustment under ${policy}. ` +
      `On ${f.purchaseDate} I bought ${itemLine(f)} from ${f.storeName}${order} for ${money(f.paid)}. ` +
      `${f.storeName} now sells the same item for ${priceNow}. ` +
      `My request is within the claim window, which runs until ${f.deadline}. ` +
      `Please refund the difference of ${refund} to my original payment method and confirm once it's processed. Thank you.`
    );
  }

  return (
    `Hi! I bought ${itemLine(f)} from ${f.storeName} on ${f.purchaseDate}${order} for ${money(f.paid)}. ` +
    `I noticed it's now ${priceNow} on ${f.storeName}. ` +
    `Under ${policy}, could you please refund the difference of ${refund}? ` +
    `I'm within the window (claim by ${f.deadline}) and I'm happy to share my receipt. Thank you so much!`
  );
}

/** Short points to say at the store's service desk. */
export function inStoreScript(f: ClaimFacts): string[] {
  const diff = refundAmount(f.paid, f.now);
  return [
    `Bring your receipt (or order confirmation) and your phone.`,
    `Say: "Hi, I bought this on ${f.purchaseDate} for ${money(f.paid)} and it's now ${
      f.now !== null && diff > 0 ? money(f.now) : "lower"
    }. Could I get a price adjustment for the difference${diff > 0 ? ` of ${money(diff)}` : ""}?"`,
    `If they ask, show today's price on ${possessive(f.storeName)} website or app for the exact same item.`,
    `Ask for the refund on your original payment method, and keep the new receipt.`,
  ];
}

// ---------- Checking an AI rewrite ----------

/** Every money amount in the text, as "12.34". */
export function amountsIn(text: string): string[] {
  return [...text.matchAll(/\$?\s?(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?!\d)/g)].map(
    (m) => `${Number(m[1].replace(/,/g, ""))}.${m[2]}`,
  );
}

/**
 * Returns the rewrite only if it keeps every fact and invents none:
 * the same money amounts, the order number, the deadline, no links,
 * and a sensible length. Otherwise null, and the app keeps its own message.
 */
export function checkRewrite(rewrite: string, f: ClaimFacts): string | null {
  const text = rewrite.trim().replace(/^["']|["']$/g, "").trim();
  if (text.length < 40 || text.length > 900) return null;
  if (/https?:\/\/|www\.|\[[^\]]*\]/i.test(text)) return null;

  const diff = refundAmount(f.paid, f.now);
  const allowed = new Set([f.paid.toFixed(2)]);
  if (f.now !== null) allowed.add(f.now.toFixed(2));
  if (diff > 0) allowed.add(diff.toFixed(2));
  const found = amountsIn(text);
  if (found.some((a) => !allowed.has(a))) return null; // a made-up amount
  if (diff > 0 && !found.includes(diff.toFixed(2))) return null; // the refund must be there
  if (f.orderNumber && !text.replace(/\s/g, "").includes(f.orderNumber.replace(/\s/g, ""))) return null;
  if (!text.includes(f.deadline)) return null;
  return text;
}

export const REWRITE_PROMPT = `You rewrite a customer's price-adjustment request so it sounds natural and polite.
Rules:
- Keep every fact exactly as written: store, item, item number, order number, dates and every dollar amount.
- Do not add any new fact, amount, date, promise, threat or link. Do not mention lawyers or reviews.
- Write in first person, as the customer, in 2 to 5 sentences, under 700 characters.
- Return only the message text.`;
