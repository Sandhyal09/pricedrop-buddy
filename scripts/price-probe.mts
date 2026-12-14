// One-off test: can we read prices from each store, politely, from GitHub's
// servers? Usage: node scripts/price-probe.mts "<url1>,<url2>,..."
import { checkPrice, extractVariants, USER_AGENT } from "../src/lib/price-check.ts";

const urls = (process.argv[2] ?? "")
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean);

for (const url of urls) {
  const host = new URL(url).hostname;
  const started = Date.now();
  const r = await checkPrice(url);
  console.log(
    `${host.padEnd(22)} ${r.status.padEnd(12)} ${r.price !== null ? "$" + r.price.toFixed(2) : "-".padEnd(8)}  ${r.detail} (${Date.now() - started} ms)`,
  );
  // Does the page's product data list sizes, colors and stock? (Read once more, politely.)
  if (r.status === "ok") {
    try {
      const html = await (await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(20_000) })).text();
      const v = extractVariants(html);
      const count = (f: (x: (typeof v)[number]) => boolean) => v.filter(f).length;
      console.log(
        `  variants: ${v.length} · with codes ${count((x) => x.codes.length > 0)} · color ${count((x) => !!x.color)} · size ${count((x) => !!x.size)} · stock ${count((x) => x.inStock !== null)} · sold out ${count((x) => x.inStock === false)}`,
      );
      for (const x of v.slice(0, 3)) console.log(`  e.g. ${JSON.stringify(x)}`);
    } catch (err) {
      console.log(`  variants: could not read (${String(err)})`);
    }
  }
  await new Promise((res) => setTimeout(res, 3000));
}
