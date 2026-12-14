// Size/color-aware price checks: the shopper's exact variant sets the price
// and stock, matched by the item number on their receipt.
import { extractVariants, matchVariant, readProductPage } from "../src/lib/price-check.ts";
import { buildDropEmail } from "../scripts/reminders-core.mts";

let fail = 0;
const ok = (cond: boolean, msg: string) => { if (!cond) { fail++; console.log("FAIL", msg); } };
const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

// Old Navy style: one Product, an offer per variant with its own sku and stock.
const oldNavy = ld({
  "@type": "Product", name: "PowerSoft Zip Run Jacket", sku: "609397",
  offers: [
    { "@type": "Offer", sku: "609397012", gtin13: "6093970120002", price: "24.97", availability: "https://schema.org/OutOfStock", itemOffered: { color: "Lost in the Woods", size: "S" } },
    { "@type": "Offer", sku: "609397022", gtin13: "6093970220009", price: "19.97", availability: "https://schema.org/InStock", itemOffered: { color: "Black", size: "S" } },
  ],
});
const v = extractVariants(oldNavy);
ok(v.length === 2, "two variants");
ok(v[0].color === "Lost in the Woods" && v[0].size === "S" && v[0].inStock === false, "color, size and stock read");
ok(matchVariant(v, "609397-012")?.price === 24.97, "match by item number with a dash");
ok(matchVariant(v, "6093970220009")?.color === "Black", "match by GTIN");
ok(matchVariant(v, null) === null && matchVariant(v, "123") === null, "no code or too short: no match");

let r = readProductPage(oldNavy, "609397012");
ok(r?.price === 24.97 && r.soldOut === true && r.matched === true, "exact variant price, sold out");
r = readProductPage(oldNavy, "609397022");
ok(r?.price === 19.97 && r.soldOut === false, "exact variant price, in stock");
r = readProductPage(oldNavy, null);
ok(r?.price === 19.97 && r.soldOut === false && r.matched === false, "no code: lowest price, not marked sold out");

// ProductGroup with hasVariant, and a 12-digit UPC from a receipt matching a 14-digit GTIN.
const group = ld({
  "@context": "https://schema.org", "@type": "ProductGroup", name: "Walker Coat",
  hasVariant: [
    { "@type": "Product", gtin14: "00197957578734", color: "Red Beige", size: "XS", offers: { "@type": "Offer", price: 85.5, availability: "OutOfStock" } },
    { "@type": "Product", gtin14: "00197957578741", color: "Burgundy", size: "XS", offers: { "@type": "Offer", price: 85.5, availability: "InStock" } },
  ],
});
r = readProductPage(group, "197957578734");
ok(r?.matched === true && r.soldOut === true && r.price === 85.5, "UPC-12 matches GTIN-14, sold out");
ok(extractVariants(group).length === 2, "variants from hasVariant");

// Pages without variant data still work as before.
ok(readProductPage(ld({ "@type": "Product", offers: { price: "49.00" } }), "123456")?.price === 49, "plain product price");
ok(readProductPage("<html>no data</html>", "123456") === null, "no price: null");

// The drop email warns when the size/color is sold out.
const base = {
  id: "1", user_id: "u", store_id: "gap", store_name: "Old Navy", product_name: "Run Jacket", product_url: null,
  price_paid: 49.99, purchase_date: "2026-12-05", window_days: 14, status: "tracking", reminded_3d: false, reminded_1d: false,
  last_price: null, last_checked_at: null, last_check_status: null, deadline: "2026-12-19", days: 5, newPrice: 24.97,
};
const email = buildDropEmail([{ ...base, soldOut: true } as never], "https://example.com");
ok(email.text.includes("sold out online") && email.html.includes("sold out online"), "sold-out note in drop email");
ok(!buildDropEmail([base as never], "https://example.com").text.includes("sold out"), "no note when in stock");

console.log(fail ? `${fail} failure(s)` : "PASS variant-aware price checks");
process.exit(fail);
