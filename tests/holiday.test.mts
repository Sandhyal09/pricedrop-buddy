import { claimDeadline, daysLeft, holidayFor } from "../src/lib/stores.ts";
// store, purchase, window, expected deadline
const cases: [string | null, string, number, string][] = [
  ["bestbuy", "2026-11-20", 15, "2027-01-15"], // inside holiday window
  ["bestbuy", "2026-10-30", 15, "2027-01-15"], // first holiday day
  ["bestbuy", "2026-12-31", 15, "2027-01-15"], // last holiday day
  ["bestbuy", "2026-10-29", 15, "2026-11-13"], // day before: normal window
  ["bestbuy", "2027-01-01", 15, "2027-01-16"], // after: normal window
  ["target", "2026-11-05", 14, "2026-12-24"], // holiday is later than 14 days
  ["target", "2026-12-20", 14, "2027-01-03"], // normal 14 days is later
  ["target", "2026-10-31", 14, "2026-11-14"], // before holiday
  ["homedepot", "2026-11-20", 30, "2026-12-20"], // no holiday rule
  ["other", "2026-11-20", 10, "2026-11-30"],
  [null, "2026-11-20", 15, "2026-12-05"], // no store given: old behaviour
];
let fail = 0;
for (const [store, p, w, want] of cases) {
  const got = claimDeadline(p, w, store);
  const ok = got === want;
  if (!ok) fail++;
  console.log(ok ? "PASS" : "FAIL", store, p, w, "->", got, ok ? "" : `(want ${want})`);
}
// A Best Buy purchase from Nov 20 is still open on Dec 14.
if (daysLeft(claimDeadline("2026-11-20", 15, "bestbuy"), "2026-12-14") !== 32) fail++;
if (holidayFor("bestbuy", "2026-11-20")?.claimBy !== "2027-01-15") fail++;
if (holidayFor("homedepot", "2026-11-20") !== null) fail++;
process.exit(fail);
