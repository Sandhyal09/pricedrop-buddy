// New stores: Macy's holiday window and store detection on receipts.
import { claimDeadline } from "../src/lib/stores.ts";
import { findStore } from "../src/lib/receipt-parser.ts";
let fail = 0;
const deadlines: [string, string, number, string][] = [
  ["macys", "2026-11-20", 10, "2026-12-24"], // Macy's holiday window
  ["macys", "2026-11-11", 10, "2026-11-21"], // day before it starts
  ["macys", "2026-12-24", 10, "2027-01-03"], // normal 10 days is later
  ["kohls", "2026-12-01", 14, "2026-12-15"],
  ["gap", "2026-12-01", 14, "2026-12-15"],
];
for (const [s, p, w, want] of deadlines) {
  const got = claimDeadline(p, w, s);
  if (got !== want) { fail++; console.log("FAIL", s, p, got, "want", want); }
}
const receipts: [string, string][] = [
  ["OLD NAVY #4521\nNEW YORK NY", "gap"],
  ["BANANA REPUBLIC FACTORY", "gap"],
  ["Thank you for shopping at Macy's", "macys"],
  ["KOHLS #1234", "kohls"],
  ["KOHL'S\nYes2You Rewards", "kohls"],
  ["TARGET\nExpect More. Pay Less.", "target"],
  ["Mind the gap between the shelves", ""],
];
for (const [text, want] of receipts) {
  const got = findStore(text);
  if (got !== want) { fail++; console.log("FAIL store", JSON.stringify(text), got, "want", want); }
}
console.log(fail ? `${fail} failure(s)` : "PASS new store rules and detection");
process.exit(fail);
