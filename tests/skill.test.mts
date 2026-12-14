// The Agensi skill: its store files match src/lib/stores.ts, and its
// deadline script gives the same answers as the website.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { claimDeadline, STORES } from "../src/lib/stores.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let fail = 0;

const check = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", join(root, "scripts/build-skill.mts"), "--check"], { encoding: "utf8" });
if (check.status !== 0) {
  fail++;
  console.log("FAIL skill store files are stale:", check.stderr.trim());
} else console.log("PASS skill store files are up to date");

const py = spawnSync("python3", ["--version"], { encoding: "utf8" });
if (py.status !== 0) {
  console.log("SKIP python3 not installed, script not run");
  process.exit(fail);
}

const dates = ["2026-10-29", "2026-10-30", "2026-11-01", "2026-11-12", "2026-11-20", "2026-12-10", "2026-12-20", "2026-12-24", "2026-12-31", "2027-01-05"];
const script = join(root, "skill/pricedrop-buddy/scripts/deadline.py");
for (const s of STORES.filter((x) => x.windowDays !== null)) {
  for (const d of dates) {
    const run = spawnSync("python3", [script, "--store", s.id, "--purchased", d, "--today", "2026-12-14", "--json"], { encoding: "utf8" });
    const got = run.status === 0 ? JSON.parse(run.stdout).claim_by : `error: ${run.stderr.trim()}`;
    const want = claimDeadline(d, s.windowDays!, s.id);
    if (got !== want) {
      fail++;
      console.log("FAIL", s.id, d, "script", got, "site", want);
    }
  }
}
// Names people type should find the right store.
for (const [name, want] of [["Old Navy", "Gap, Old Navy or Banana Republic"], ["Macy's", "Macy's"], ["Best Buy", "Best Buy"], ["kohls.com", "Kohl's"]]) {
  const run = spawnSync("python3", [script, "--store", name, "--purchased", "2026-12-01", "--json"], { encoding: "utf8" });
  const got = run.status === 0 ? JSON.parse(run.stdout).store : run.stderr.trim();
  if (got !== want) {
    fail++;
    console.log("FAIL alias", name, "->", got);
  }
}
console.log(fail ? `${fail} failure(s)` : "PASS script matches the website for every store and date");
process.exit(fail);
