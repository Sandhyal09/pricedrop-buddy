// Writes the Agensi skill's store files from src/lib/stores.ts, so the website
// and the skill always use the same rules. Run: npm run skill
// With --check, only reports whether the files are up to date (used by the tests).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { STORES, RULES_LAST_CHECKED, formatDate } from "../src/lib/stores.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const refDir = join(root, "skill/pricedrop-buddy/references");

const listed = STORES.filter((s) => s.windowDays !== null);

const json =
  JSON.stringify(
    {
      last_checked: RULES_LAST_CHECKED,
      stores: Object.fromEntries(
        listed.map((s) => [
          s.id,
          {
            name: s.name,
            days: s.windowDays,
            how_to_claim: s.howToClaim,
            holidays: (s.holidays ?? []).map((h) => ({
              name: `${s.name} ${h.name}`,
              buy_from: h.buyFrom,
              buy_to: h.buyTo,
              claim_by: h.claimBy,
            })),
          },
        ]),
      ),
    },
    null,
    2,
  ) + "\n";

const md = [
  "# Store rules",
  "",
  `Last checked: **${formatDate(RULES_LAST_CHECKED)}**. Stores change these rules, so tell users to check the store's own policy before claiming.`,
  "",
  "These rules cover the store lowering **its own** price after you buy. Days are calendar days after the purchase date. This file is generated from the PriceDrop Buddy app; `stores.json` has the same rules for the script.",
  "",
  ...listed.flatMap((s) => [
    `## ${s.name}`,
    "",
    `- **Normal window:** ${s.windowDays} days.`,
    ...(s.holidays ?? []).map(
      (h) =>
        `- **${h.name}:** bought **${formatDate(h.buyFrom)} to ${formatDate(h.buyTo)}** → can claim until **${formatDate(h.claimBy)}**.`,
    ),
    `- **How to claim:** ${s.howToClaim}`,
    `- **Notes:** ${s.note}`,
    ...(s.policyUrl ? [`- **Policy page:** ${s.policyUrl}`] : []),
    "",
  ]),
  "## Stores without a rule here",
  "",
  "Ask the user how many days their store gives, and use the script's `--days` option. Many stores (for example Walmart.com and Amazon) do not refund price drops after purchase, so suggest checking the store's policy.",
  "",
].join("\n");

const files: [string, string][] = [
  [join(refDir, "stores.json"), json],
  [join(refDir, "stores.md"), md],
];

if (process.argv.includes("--check")) {
  const stale = files.filter(([path, text]) => {
    try {
      return readFileSync(path, "utf8") !== text;
    } catch {
      return true;
    }
  });
  if (stale.length) {
    console.error("Skill store files are out of date. Run: npm run skill");
    process.exit(1);
  }
  console.log("Skill store files are up to date.");
} else {
  for (const [path, text] of files) writeFileSync(path, text);
  console.log(`Wrote ${files.length} files for ${listed.length} stores.`);
}
