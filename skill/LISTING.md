# Agensi listing: copy each field into the submit form

Not part of the skill. To make the upload zip: `npm run skill`, then `cd skill && zip -r pricedrop-buddy-skill.zip pricedrop-buddy`.
Agensi doesn't allow links to outside websites in any of these fields, so there are none.

---

## 1. ZIP
Upload `pricedrop-buddy-skill.zip`.

## 2. Agensi tools
**None.** Leave this empty. The skill uses no paid tools, so buyers are never charged per use.

## 3. Logo
Upload `logo-512.png`.

## 4. Name (max 60 characters)
Price Drop Refund Deadline Finder for Receipts

## 5. Summary (max 300 characters, one sentence)
Share a store receipt and get the last day to claim a price-drop refund for every item, with the exact steps to claim it at Target, Best Buy, Macy's, Kohl's, Home Depot, Costco, Gap, Old Navy or Banana Republic.

## 6. What it does (3 to 6 items, each starts with a verb)
- Reads receipts, order emails and purchase lists, skipping tax, totals and fees
- Finds each item's last day to claim a lower price, including holiday price-match windows
- Sorts items by deadline and shows how many days are left
- Explains exactly how to claim at that store, and which items are excluded
- Works out your refund when you tell it today's price

## 7. Who it's for (up to 4)
- **Holiday shoppers:** know which gifts can still get money back. *Sample request:* "Here's my Target receipt from Black Friday. If the price drops, when can I still claim?"
- **Big-ticket buyers:** protect a TV, laptop or appliance purchase. *Sample request:* "I bought a $449 TV at Best Buy on Nov 20. How long can I get a price adjustment?"
- **Busy families:** sort a pile of receipts by deadline. *Sample request:* "Here are four receipts from this month. Which deadlines are closest?"
- **Deal hunters:** check a refund before going to the store. *Sample request:* "The coat I bought at Macy's for $179 is now $129. Can I get the difference, and how?"

## 8. Description (Markdown, shown as "About this skill")

**The problem.** Target, Best Buy, Macy's, Kohl's, Home Depot, Costco and others refund the difference if their own price drops soon after you buy. But you only get 10 to 30 days, every store has different rules, holiday windows change every year, and nobody keeps track. The money is left behind.

**How it works.** Give your agent a receipt photo, PDF, order confirmation email or a typed list. The skill:
1. reads the store, purchase date, order number and every item with its price,
2. looks up that store's price-adjustment window, including holiday price-match dates,
3. works out each item's last day to claim, with a small built-in Python script for exact date math (or step-by-step rules if Python isn't available),
4. answers with a table sorted by deadline, plus how to claim at that store and what is excluded.

**Why it beats asking an AI by hand.** General AI answers often guess store windows or miss holiday extensions. This skill uses a maintained table of store rules (last checked December 2026), counts calendar days the same way the stores do, never invents prices, and tells you when a window has already closed.

**Use cases.** Holiday gift receipts, big electronics and appliance purchases, clothing bought before a sale, and checking a refund before going to the store.

**Known limitations.** It does not check live prices on store websites: you check today's price, and it works out the refund. Stores change their rules, so always confirm with the store before claiming. It covers the store lowering its own price, not matching other retailers.

## 9. Technical details (optional)
- `SKILL.md`: instructions the agent follows.
- `references/stores.md`: store windows, holiday dates, how to claim and exclusions.
- `scripts/deadline.py`: Python 3 standard library only. Runs on its own, reads no files, makes no network calls. Example: `python3 deadline.py --store bestbuy --purchased 2026-11-20`.

## 10. See it in action

**Request:**
"Here's my Best Buy receipt from November 20, 2026: Samsung 55-inch 4K TV $449.99, Sony WH-1000XM5 headphones $329.99, HDMI cable $24.99. Today the TV is $399.99 on bestbuy.com. When can I still get money back, and how much?"

**Result:**
Your earliest deadline is **January 15, 2027 (32 days left)**, thanks to Best Buy's Holiday Price Match Guarantee, which covers purchases from Oct 30 to Dec 31, 2026.

| Item | Paid | Claim by | Days left | Rule |
| --- | --- | --- | --- | --- |
| Samsung 55" 4K TV | $449.99 | Jan 15, 2027 | 32 | Best Buy holiday price match |
| Sony WH-1000XM5 headphones | $329.99 | Jan 15, 2027 | 32 | Best Buy holiday price match |
| HDMI cable | $24.99 | Jan 15, 2027 | 32 | Best Buy holiday price match |

**Your refund right now:** the TV dropped from $449.99 to $399.99, so you can claim **$50.00**.

**How to claim at Best Buy:** use Best Buy's online chat, or visit a store with your receipt. Have your order number ready.

**Check first:** make sure today's price is for the exact same model, sold by Best Buy (not a Marketplace seller), and not open-box or clearance.

Store policies change, so confirm with Best Buy before you claim.

## 11. Compatibility note
Works in any agent that supports SKILL.md skills. Python 3 is optional, for exact date math; without it the agent follows the written steps. No API keys or accounts needed.

## 12. Pricing
**Free** to start.

## 13. Categories (up to 3)
Pick the closest ones Agensi offers, in this order: Personal finance (or Finance), Shopping / E-commerce, Productivity.

## 14. Tags and use cases
Tags: price adjustment, price match, price drop, refund, receipt, holiday shopping, Target, Best Buy, Macy's, Kohl's, Costco, Home Depot, deadlines
Use cases: check refund deadlines on a receipt; holiday price match; get money back when a price drops

## 15. Permissions
Should show: reads no files outside the skill, no network access, no environment variables. The script runs locally with Python if available. If the form shows anything else, check before you submit.

## 16. Limitations and FAQ

**Limitations**
- Doesn't check live prices; you tell it today's price.
- US store rules only, last checked December 14, 2026.
- Covers each store's own price drops, not matching other retailers.

**FAQ**
- *Does it store my receipts?* No. It only reads what you share in the conversation.
- *Will it cost me anything per use?* No. It uses no paid tools.
- *What if my store isn't listed?* Tell it how many days your store gives, and it works out the date.
- *Are holiday windows included?* Yes: Best Buy, Target and Macy's 2026 holiday price-match dates. They are updated each year.

## 17. Screenshots and video
Optional. A screenshot of your own agent answering the request above works well.
