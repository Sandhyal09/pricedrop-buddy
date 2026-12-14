// Claim messages: every tone carries the facts, and an AI rewrite is only
// accepted when it keeps them and invents nothing.
import { claimMessage, inStoreScript, checkRewrite, refundAmount, amountsIn, possessive, type ClaimFacts } from "../src/lib/claim-message.ts";

const f: ClaimFacts = {
  storeName: "Best Buy", productName: "Samsung 55\" 4K TV", sku: "6578432", orderNumber: "BBY01-806512345678",
  purchaseDate: "Nov 20, 2026", paid: 449.99, now: 399.99, deadline: "Jan 15, 2027",
  policyName: "Holiday Price Match Guarantee", howToClaim: "Use Best Buy's online chat.",
};
let fail = 0;
const ok = (cond: boolean, msg: string) => { if (!cond) { fail++; console.log("FAIL", msg); } };

ok(refundAmount(449.99, 399.99) === 50, "refund is 50.00");
ok(refundAmount(100, 120) === 0 && refundAmount(100, null) === 0, "no refund when price isn't lower");

for (const tone of ["friendly", "short", "firm"] as const) {
  const m = claimMessage(f, tone);
  for (const want of ["$449.99", "$399.99", "$50.00", "BBY01-806512345678", "Jan 15, 2027", "Nov 20, 2026", "Holiday Price Match Guarantee", "6578432"]) {
    ok(m.includes(want), `${tone} message has ${want}`);
  }
  ok(!/\[/.test(m), `${tone} message has no placeholders when the price is known`);
  ok(checkRewrite(m, f) === m, `${tone} message passes its own check`);
}

const unknown = claimMessage({ ...f, now: null }, "friendly");
ok(unknown.includes("[today's price]") && unknown.includes("[the difference]"), "placeholders when price unknown");
ok(claimMessage({ ...f, policyName: null, orderNumber: null, sku: null }).includes("your price adjustment policy"), "normal policy wording");
ok(inStoreScript(f).some((s) => s.includes("$50.00")), "in-store script has the refund");

const good = "Hello! On Nov 20, 2026 I bought a Samsung 55\" 4K TV (order BBY01-806512345678) for $449.99, and it's now $399.99. Could you refund the $50.00 difference under your Holiday Price Match Guarantee? I'm within the window, which ends Jan 15, 2027. Thanks!";
ok(checkRewrite(good, f) !== null, "accepts a faithful rewrite");
ok(checkRewrite(good.replace("$50.00", "$60.00"), f) === null, "rejects a changed refund");
ok(checkRewrite(good + " I was also charged $12.99 for shipping.", f) === null, "rejects an invented amount");
ok(checkRewrite(good.replace("BBY01-806512345678", "BBY01-999"), f) === null, "rejects a changed order number");
ok(checkRewrite(good.replace("Jan 15, 2027", "January 30"), f) === null, "rejects a changed deadline");
ok(checkRewrite(good + " See https://example.com", f) === null, "rejects links");
ok(checkRewrite("Refund please.", f) === null, "rejects too short");
ok(amountsIn("$1,299.00 and 5.50").join() === "1299.00,5.50", "reads amounts with commas");

ok(possessive("Best Buy") === "Best Buy's" && possessive("Macy's") === "Macy's" && possessive("Kohl's") === "Kohl's" && possessive("Gap, Old Navy or Banana Republic") === "the store's", "store names in possessive form");

console.log(fail ? `${fail} failure(s)` : "PASS claim messages");
process.exit(fail);
