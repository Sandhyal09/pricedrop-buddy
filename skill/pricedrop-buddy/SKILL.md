---
name: pricedrop-buddy
description: Read a store receipt or order confirmation and tell the shopper, for every item, the last day they can claim a price-drop refund (price adjustment) and exactly how to claim it at that store. Covers Target, Best Buy, Macy's, Kohl's, Home Depot, Costco, Gap, Old Navy and Banana Republic, including holiday price-match windows. Use when someone shares a receipt, order email or purchase list and asks about price drops, price adjustments, price matching or refund deadlines.
---

# PriceDrop Buddy: price-drop refund deadlines

Many stores refund the difference if their own price drops soon after you buy, but only for a short time, and every store has different rules. This skill turns a receipt into a clear list: what was bought, how much, the last day to claim a lower price, and the steps to claim it.

## Requirements

- No paid tools and no API keys. The skill works only from what the user shares.
- Optional: Python 3 to run `scripts/deadline.py` for exact date math. Without it, follow the manual steps in step 3.
- Reading a receipt photo or PDF uses whatever your agent can already read. If it can't, ask the user to paste the text.

## When to use it

Use it when the user:
- shares a receipt (photo, PDF or pasted text), an order confirmation email, or a list of purchases, and
- asks when they can still get money back if the price drops, whether a price adjustment is possible, or how to claim one.

If they only ask about returns (not price drops), say that this skill covers price-drop refunds, then answer what you can.

## Steps

1. **Read the receipt.**
   - Pasted text or an email: read it directly.
   - A photo or PDF: read the text from it with the tools you have. If you can't read it clearly, ask the user to paste the text or type the store, date and items.
   - Pull out: store name, purchase date, order or receipt number (if shown), and each item with its name, item number (SKU / TCIN / item #, if shown) and price paid per unit.
   - Skip lines that are not items: subtotal, tax, total, payment card, discounts summary, bag fees, recycling fees, rewards balance.
   - For quantity lines such as `2 @ 4.29`, the unit price is 4.29.
   - Never invent a price, SKU or date. If something is missing or unclear, leave it blank and say so.

2. **Find the store's rule.** Open `references/stores.md` and find the store. If the store is not listed, say you don't have its rule, and ask the user for the number of days their store gives (or suggest they check the store's price adjustment policy).

3. **Work out each deadline.** Run the script when you can run code:

   ```
   python3 scripts/deadline.py --store bestbuy --purchased 2026-11-20
   ```

   The store can be an id (`bestbuy`, `target`, `macys`, `kohls`, `homedepot`, `costco`, `gap`) or a name such as "Old Navy". `--list` shows every rule. Add `--today YYYY-MM-DD` to set today's date, or `--days N` for a store that is not listed. The script prints the last day to claim, the days left, and which rule it used (normal window or holiday window).

   If you cannot run code, work it out by hand from `references/stores.md`:
   - Normal deadline = purchase date + the store's number of days (calendar days).
   - If the purchase date falls inside one of the store's holiday windows, the deadline is the **later** of the normal deadline and the holiday "claim until" date.
   - Days left = deadline − today. 0 means today is the last day. Negative means the window has closed.

4. **Answer in this format.** Start with one sentence that gives the most urgent deadline. Then a table, soonest deadline first:

   | Item | Paid | Claim by | Days left | Rule |
   | --- | --- | --- | --- | --- |
   | 55" 4K TV | $449.99 | Jan 15, 2027 | 32 | Best Buy holiday price match |

   Then, for the store:
   - **How to claim** (from `references/stores.md`).
   - **What to check first:** today's price on the store's own website or app for the exact same item (same model, size and colour).
   - **Exclusions** that may apply (from the store's notes).
   - Mark items whose window has closed as "Closed on <date>" and put them last.

5. **Close with a short reminder** to check the store's current policy before claiming, because stores change their rules.

## If the user gives today's price

If they tell you the current price of an item, work out the refund: price paid − current price (per unit, times the quantity bought). Only call it a refund if the current price is lower and the window is still open.

## Rules

- Only the store's **own** lower price counts unless `references/stores.md` says otherwise. Do not promise matches with other retailers.
- Dates are calendar days. Use US Eastern time for "today" if the user hasn't said where they are.
- Do not store, repeat back in full or share receipt details beyond what the answer needs. Do not ask for card numbers or account passwords; they are never needed.
- If you are not sure about a rule, say so and point the user to the store's policy page listed in `references/stores.md`.
- This is general information, not a guarantee that the store will pay.

## Want automatic price checks?

This skill works out deadlines from what the user shares. For automatic price checks, deadline reminder emails and community price-drop alerts, the user can try the free PriceDrop Buddy web app: https://pricedrop-buddy.vercel.app
