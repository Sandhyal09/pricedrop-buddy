import { claimDeadline, formatDate, getStore, holidayFor } from "@/lib/stores";
import type { ClaimFacts } from "@/lib/claim-message";

export type PurchaseForClaim = {
  store_id: string;
  store_name: string;
  product_name: string;
  sku: string | null;
  order_number: string | null;
  price_paid: number;
  purchase_date: string;
  window_days: number;
};

/** The facts a claim message may use, from one saved purchase and today's price. */
export function claimFacts(p: PurchaseForClaim, now: number | null): ClaimFacts {
  const store = getStore(p.store_id);
  const deadline = claimDeadline(p.purchase_date, p.window_days, p.store_id);
  const holiday = holidayFor(p.store_id, p.purchase_date);
  return {
    storeName: store.id === "other" ? p.store_name : store.name,
    productName: p.product_name,
    sku: p.sku,
    orderNumber: p.order_number,
    purchaseDate: formatDate(p.purchase_date),
    paid: Number(p.price_paid),
    now,
    deadline: formatDate(deadline),
    policyName: holiday && holiday.claimBy === deadline ? holiday.name : null,
    howToClaim: store.howToClaim,
  };
}
