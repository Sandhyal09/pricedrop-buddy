# Agensi listing text (for the Creator Dashboard, not part of the skill)

To make the upload zip: `npm run skill`, then zip the `skill/pricedrop-buddy` folder (see the README).

**Name:** PriceDrop Buddy: price-drop refund deadlines

**Short description:**
Share a receipt and find out, for every item, the last day to claim a price-drop refund and how to claim it. Covers Target, Best Buy, Macy's, Kohl's, Home Depot, Costco, Gap, Old Navy and Banana Republic, including holiday price-match windows.

**Long description:**
Target, Best Buy, Macy's, Kohl's, Home Depot, Costco and others refund the difference if their own price drops soon after you buy, but only for 10 to 30 days, and each store has different rules. Most people never check, so the money is left behind.

Give your agent a receipt photo, order email or list of purchases. This skill:
- reads the store, date and every item (skipping tax, totals and fees)
- works out each item's claim deadline, including holiday windows (for example, Best Buy purchases from Oct 30 to Dec 31, 2026 can be claimed until Jan 15, 2027)
- lists items soonest-deadline first, with days left
- tells you exactly how to claim at that store, and which items are excluded
- works out your refund if you tell it today's price

Includes a small Python script for exact date math. No API keys, no accounts, nothing stored.

From the maker of the free PriceDrop Buddy web app (https://pricedrop-buddy.vercel.app), which adds automatic price checks and reminder emails.

**Category:** Personal finance / Shopping (or the closest category available)

**Tags:** shopping, price match, price adjustment, refunds, receipts, deadlines, holiday

**Suggested price:** free, or $1 to $3 one-time to start. Store rules change every year, so plan to update the holiday dates each fall.

**Example prompt for the listing:**
"Here's my Best Buy receipt from November 20. If the price drops, when can I still get money back?"
