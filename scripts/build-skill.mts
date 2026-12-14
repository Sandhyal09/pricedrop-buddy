// Writes the Agensi skill's store files from src/lib/stores.ts, so the website
// and the skill always use the same rules. Run: npm run skill
// With --check, only reports whether the files are up to date (used by the tests).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { STORES, RULES_LAST_CHECKED, formatDate } from "../src/lib/stores.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const refDir = join(root, "skill/pricedrop-buddy/references");
const scriptPath = join(root, "skill/pricedrop-buddy/scripts/deadline.py");

const listed = STORES.filter((s) => s.windowDays !== null);

const rules =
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
    4,
  );

const md = [
  "# Store rules",
  "",
  `Last checked: **${formatDate(RULES_LAST_CHECKED)}**. Stores change these rules, so tell users to check the store's own policy before claiming.`,
  "",
  "These rules cover the store lowering **its own** price after you buy. Days are calendar days after the purchase date. This file is generated from the PriceDrop Buddy app; `scripts/deadline.py` has the same rules built in.",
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

// The script must work on its own (Agensi runs scripts without the other package
// files), so the rules go inside it, between its RULES markers.
const START = "# --- RULES START";
const END = "# --- RULES END ---";
const script = readFileSync(scriptPath, "utf8");
const a = script.indexOf(START);
const b = script.indexOf(END);
if (a < 0 || b < 0) throw new Error("deadline.py is missing its RULES markers");
const startLine = script.slice(a, script.indexOf("\n", a) + 1);
// JSON true/false/null never appear in these rules, so JSON is valid Python here.
const newScript = script.slice(0, a) + startLine + `RULES = ${rules}\n` + script.slice(b);

const files: [string, string][] = [
  [scriptPath, newScript],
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
  // stores.json is no longer used: the rules live inside the script.
}
