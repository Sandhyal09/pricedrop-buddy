<div align="center">

<img src="docs/logo.svg" width="64" height="64" alt="">

# PriceDrop Buddy™

**Bought something and the price dropped? Get the difference back before the deadline.**

[**Try it live →**](https://pricedrop-buddy.vercel.app) &nbsp;·&nbsp; [How it works](#how-it-works) &nbsp;·&nbsp; [Engineering notes](#engineering-notes) &nbsp;·&nbsp; [Run it yourself](#run-it-yourself)

[![Checks](https://github.com/Sandhyal09/pricedrop-buddy/actions/workflows/ci.yml/badge.svg)](https://github.com/Sandhyal09/pricedrop-buddy/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-1d1a4f)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-0b7a4b)
![Cost](https://img.shields.io/badge/running%20cost-%240%2Fmonth-ffd60a)

<img src="docs/demo.gif" width="860" alt="Walkthrough: the home page, a dashboard with a $70 refund ready to claim and a Price Radar alert, then the account settings">

</div>

## The problem

Target, Best Buy, Macy's, Kohl's, Home Depot, Costco and others will refund the difference if their price falls soon after you buy. But you only get **10 to 30 days**, every store has different rules, and nobody re-checks prices on things they already bought. The money is simply left on the table.

PriceDrop Buddy keeps the receipts, watches the prices, counts down every deadline and tells you exactly how to claim.

## What it does

| Feature | What it does |
| --- | --- |
| **Scan any receipt** | Photograph a paper receipt or upload an order confirmation. OCR reads the text, then an [AI reader with safety checks](#ai-receipt-reading) (or the rule-based parser as a backup) pulls out the store, date, order number and every item. A review screen lets you fix anything before saving. Photos are never stored. |
| **Deadline countdown** | Each purchase gets its store's claim window, a days-left badge that turns red at 3 days, and store-specific steps to claim. |
| **Automatic price checks** | Every 6 hours a polite bot reads the price where stores allow it. A drop triggers an email: *"Claim $70 before Nov 13."* |
| **One-tap checks** | Where stores block bots, one button opens the product page; type the price you see and the app works out what you can claim. |
| **Community Price Radar** | When one shopper (or the bot) sees a lower price, everyone else who bought the same item and is still inside the window gets an alert. Anonymous, rate-limited, and always "check it yourself". |
| **Reminder emails** | One email per person, 3 days and 1 day before a window closes. Never sent twice. |
| **Money tracker** | Mark a claim as refunded and watch the total you've got back grow, then share your win. |
| **Claim message writer** | A ready-to-send message for the store's chat in three tones (friendly, short, firm), plus what to say at the counter. One tap copies it. With `AI_API_KEY` set, "Reword with AI" makes it sound natural, and the rewrite is only used if every amount, the order number and the deadline are unchanged. |
| **Proof Pack** | One printable page per purchase: what you paid, today's price, the difference, the deadline and the store's policy. Print it, save it as a PDF or show it on your phone. |
| **Holiday countdown** | During holiday price-match season, a banner counts down each store's last day and shows how many of your purchases get extra time. |
| **AI assistant skill** | The same store rules as a [skill](skill/pricedrop-buddy) for Claude, Codex, Cursor and other assistants. See [Use with AI](https://pricedrop-buddy.vercel.app/ai). |
| **Your account, your data** | Settings with a side menu, an email on/off switch, a plain-English [privacy page](https://pricedrop-buddy.vercel.app/privacy), "Download my data" and one-step account deletion. |

<table>
  <tr>
    <td width="66%"><img src="docs/screenshots/dashboard.png" alt="Dashboard showing $70 ready to claim on a TV, $110 already recovered, and a Price Radar alert on an air fryer"></td>
    <td width="34%"><img src="docs/screenshots/mobile-dashboard.png" alt="The same dashboard on a phone"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/account.png" alt="Account settings with a side menu: details, email alerts, password, data, delete account"></td>
    <td><img src="docs/screenshots/alerts.png" alt="Email alerts panel with an on/off switch"></td>
  </tr>
</table>

<sub>Screenshots use made-up sample data.</sub>

## How it works

```mermaid
flowchart LR
    shopper["Shopper<br/>(phone or laptop)"] --> site["Next.js website<br/>on Vercel"]
    site -- "receipt photo" --> ocr["OCR.space<br/>(text from image)"]
    site <-- "queries limited by<br/>row level security" --> db[("Supabase<br/>Postgres + Auth")]

    subgraph jobs["GitHub Actions (scheduled)"]
        remind["Reminders<br/>daily"]
        prices["Price checks<br/>every 6 h"]
        radar["Price Radar<br/>hourly"]
    end

    jobs <-- "server-only key" --> db
    prices -- "public price data,<br/>robots.txt respected" --> stores["Store product pages"]
    jobs -- "SMTP" --> gmail["Gmail"] --> inbox["Shopper's inbox"]
```

- **Website** ([`src/app`](src/app)): server-rendered pages and Server Actions. Every database call runs as the logged-in user, so Postgres row level security decides what they can see.
- **Scheduled jobs** ([`scripts`](scripts), [`.github/workflows`](.github/workflows)): small TypeScript programs that run on GitHub's servers for free. They are the only code holding the database's secret key.
- **Database** ([`supabase/schema.sql`](supabase/schema.sql)): purchases, price history, shared price reports and profiles, each locked down with policies and explicit grants.

## AI receipt reading

```mermaid
flowchart LR
    photo["Receipt photo"] --> ocr["OCR.space<br/>photo to text"]
    ocr --> llm["Language model<br/>strict JSON schema"]
    llm --> checks{"Checks:<br/>is every price, SKU and<br/>order number in the text?"}
    checks -- "keep what's supported" --> review["Review screen"]
    llm -. "off, slow, rate-limited<br/>or invalid reply" .-> rules["Rule-based parser"] --> review
```

The rule-based parser handles tidy receipts but misses order emails, multi-buys ("2 @ $4.29"), names split across lines and garbled store names. So scanning now goes through a language model first ([`src/lib/ai-receipt.ts`](src/lib/ai-receipt.ts)):

- **Text in, structured data out.** Only the OCR text is sent, never the photo. The model must answer in a strict JSON schema (constrained decoding), at temperature 0, with the labelling rules written into the prompt. The receipt text is marked as data so instructions hidden in it are ignored.
- **Nothing made up gets through.** Every price must appear in the receipt text, every SKU and order number too; dates must be real, not in the future and not years old. Anything that fails is dropped before the user sees it.
- **It can't break scanning.** No key, a timeout (15 s), a rate limit, an error or a malformed reply all fall back to the rules, and the user still reviews everything before saving.
- **Any OpenAI-compatible API.** The default is Groq's free plan (`openai/gpt-oss-20b`), chosen because Groq says it doesn't train on API data or keep it by default. Google's free Gemini tier was ruled out because it uses free-tier content to improve Google's products.
- **Measured, not guessed.** [`npm run eval`](scripts/eval-receipts.mts) scores both readers on [30 labelled receipts](tests/fixtures/receipts.mts) written to include the hard cases above, a receipt from an unsupported store and a photo that isn't a receipt at all. A unit test proves the checks keep every correct answer in that set.

Rule-based baseline on the test set ([full report](docs/receipt-eval.md)):

| Receipts fully right | Item precision | Item recall | Item F1 |
| --- | --- | --- | --- |
| 40% | 83% | 69% | 0.75 |

AI scores are added once the reader runs against the live model (Actions → *Receipt reader score*).

## Engineering notes

**I measured before I built.** The first plan was "check every store's price automatically". So I ran a probe from GitHub's servers against real product pages: Costco returned a price, Target served a robot check, Home Depot returned 403 and Best Buy timed out. Rather than scraping around those blocks, the bot only reads the standard machine-readable price (schema.org JSON-LD and meta tags), obeys `robots.txt`, identifies itself honestly, and backs off from blocked sites. The product then grew two features to cover the gap: one-tap checks and the crowd-powered Price Radar.

**Matching the same product across strangers.** Price Radar needs to know that two shoppers bought the same thing, from messy inputs. [`src/lib/item-key.ts`](src/lib/item-key.ts) turns product links and receipt SKUs into one stable key per store (Target TCIN, Best Buy SKU, Home Depot's 9-digit ID, Costco item number), and an SQL backfill applied the same rules to existing rows.

**Shared data, private people.** Price reports are readable by every user, but a column-level grant hides who reported them. Inserts must come from the logged-in user, are capped at 30 a day, and prices under 20% of what was paid are rejected as typos. Each alert remembers the price it announced, so nobody is emailed twice about the same drop.

**Security by default.** Row level security is on for every table and new tables aren't exposed automatically. The browser only ever holds the publishable key. Account deletion is a `security definer` function that can only delete `auth.uid()`, and purchases and price history cascade with it.

**Dates are harder than they look.** Claim windows are counted in calendar days in US Eastern time, with tests across month ends and the daylight-saving change.

**$0 to run.** Vercel, Supabase, GitHub Actions, OCR.space and Gmail are all used within their free tiers.

## Tests

```bash
npm test          # unit tests: deadlines, receipt parser, AI reader checks, scoring, price reader, item keys, reminders, Radar
npm run eval      # score the receipt readers on 30 labelled receipts
npm run lint
npm run typecheck
```

The [Checks workflow](.github/workflows/ci.yml) runs all of these plus a production build on every push.

## Project structure

```
src/app/            pages, Server Actions, account settings, privacy page
src/lib/            store rules, receipt parser, AI receipt reader, scoring, price reader, item keys
src/components/     header, forms, receipt scanner
scripts/            scheduled jobs: reminders, price checks, Price Radar
supabase/           full schema plus numbered updates
tests/              unit tests (npm test) and the labelled receipt set
.github/workflows/  scheduled jobs and the Checks workflow
```

## Roadmap

- **Publish the AI scores** and grow the receipt test set with real, anonymised receipts.
- **Claim Success Board:** which stores actually paid out, and how fast.

## Supported stores

| Store | Days to claim a lower price |
| --- | --- |
| Best Buy | 15 (holiday 2026: bought Oct 30 to Dec 31, claim until Jan 15, 2027) |
| Target | 14 (holiday 2026: bought Nov 1 to Dec 24, claim until Dec 24) |
| Home Depot | 30 |
| Costco | 30 |
| Kohl's | 14 |
| Macy's | 10 (holiday 2026: bought Nov 12 to Dec 24, claim until Dec 24) |
| Gap, Old Navy, Banana Republic | 14 |
| Any other store | You enter it |

Store rules live in one file: [`src/lib/stores.ts`](src/lib/stores.ts). Holiday windows are listed there too; add the new dates each fall. Policies change, so always check with the store before claiming.

## Run it yourself

Everything runs on free plans. The guide below assumes no prior experience.

<details>
<summary><strong>Step-by-step setup guide</strong></summary>

### 1. Connect the database

1. In Supabase, create a project (free plan) and wait about 2 minutes.
2. Open **SQL Editor → New query**, paste everything from [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. You should see "Success."
3. Open **Project Settings → API** (or **API Keys**). You need two values:
   - **Project URL**
   - **Publishable key** (older projects call it the **anon public** key)

   Never use the **secret** or **service_role** key in this app.

### 2. Put it online with Vercel

1. In Vercel, click **Add New → Project** and import this repository.
2. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your publishable key
3. Click **Deploy**.
4. Back in Supabase, open **Authentication → URL Configuration** and set **Site URL** to your Vercel address (for example `https://pricedrop-buddy.vercel.app`). Add `https://YOUR-ADDRESS.vercel.app/auth/callback` under **Redirect URLs**. This makes the sign-up confirmation email link work.

### 3. Switch on receipt scanning

1. Get a free API key at [ocr.space](https://ocr.space/ocrapi/freekey) (25,000 scans a month, 1 MB per file).
2. In Vercel, open **Settings → Environment Variables** and add `OCR_SPACE_API_KEY` with your key. Don't add `NEXT_PUBLIC_` in front: this key must stay on the server.
3. Redeploy (Deployments → ⋯ → Redeploy).
4. In Supabase, run [`supabase/updates/002_add_sku.sql`](supabase/updates/002_add_sku.sql) in the SQL Editor once. It adds the item number (SKU) column.

How receipts are read: [OCR.space](https://ocr.space) turns the photo into text, then simple rules in [`src/lib/receipt-parser.ts`](src/lib/receipt-parser.ts) find the store, date, order number and item lines (name, SKU, price), skipping totals, taxes and payment lines.

### 4. Switch on reminder emails

Reminders run every morning on GitHub Actions ([`.github/workflows/reminders.yml`](.github/workflows/reminders.yml)) and send through Gmail.

1. In Supabase, run [`supabase/updates/003_reminders.sql`](supabase/updates/003_reminders.sql) and [`supabase/updates/004_reminder_access.sql`](supabase/updates/004_reminder_access.sql) once.
2. Turn on 2-Step Verification for the Gmail account, then create an **App password** at myaccount.google.com/apppasswords.
3. In GitHub, open **Settings → Secrets and variables → Actions** and add these repository secrets:
   - `SUPABASE_URL`: your Supabase Project URL
   - `SUPABASE_SECRET_KEY`: the **secret** key from Supabase → Project Settings → API Keys (never put this in Vercel or the code)
   - `GMAIL_USER`: the Gmail address that sends the emails
   - `GMAIL_APP_PASSWORD`: the 16-character app password
4. Test it: **Actions → Daily reminders → Run workflow** with "Dry run" ticked shows the emails in the log without sending. Untick it to send for real.

How it works: [`scripts/reminders-core.mts`](scripts/reminders-core.mts) picks purchases with 2–3 days left (first reminder) or 0–1 days left (last chance), groups them into one email per user, and [`scripts/send-reminders.mts`](scripts/send-reminders.mts) sends them and marks them as sent so nobody gets a reminder twice.

### 5. Switch on price checking

1. In Supabase, run [`supabase/updates/005_price_checks.sql`](supabase/updates/005_price_checks.sql) once.
2. It uses the same GitHub secrets as reminders. Test it: **Actions → Price checks → Run workflow** (dry run first).

What we found when testing from GitHub's servers: Costco.com allowed it; Target showed a robot check, Home Depot returned 403, and Best Buy timed out (Nov 2026). Gap and Old Navy allowed it; Macy's and Kohl's returned 403 (Dec 2026). Run **Actions → Price check test** to test again: it also shows whether each page lists sizes, colors and stock.

**Size and color.** When the receipt's item number (UPC, SKU or GTIN) matches a variant in the page's product data, the check uses that exact size/color's price and stock. If that variant is sold out online, the purchase is marked `sold_out`: the dashboard, Proof Pack and drop email say the store may refuse, because many stores only adjust in-stock items. Without a match, the page's lowest price is used, as before.

### 6. Switch on Community Price Radar

Run [`supabase/updates/006_community_radar.sql`](supabase/updates/006_community_radar.sql) once. The hourly job ([`.github/workflows/radar.yml`](.github/workflows/radar.yml), logic in [`scripts/radar.mts`](scripts/radar.mts)) uses the same GitHub secrets. Items are matched by store and item number ([`src/lib/item-key.ts`](src/lib/item-key.ts)).

### 7. Switch on accounts and account deletion

Run [`supabase/updates/007_accounts.sql`](supabase/updates/007_accounts.sql) once. It adds the `profiles` table (filled in automatically for each new sign-up) and a `delete_my_account()` database function that can only delete the logged-in user. The last line should show `true`.

### 8. Switch on the home page totals (optional)

Run [`supabase/updates/008_public_stats.sql`](supabase/updates/008_public_stats.sql) once. It adds a function that returns three site-wide totals (money got back, claims, purchases tracked) and nothing about any person. The home page shows them once 25 or more purchases are tracked.

### 9. Switch on AI receipt reading (optional)

Scanning works without this; the rule-based parser is used instead.

1. Make a free account at [console.groq.com](https://console.groq.com) (no card needed). Go to **API Keys**, click **Create API Key** and copy it.
2. Optional but recommended: in Groq, open **Settings → Data Controls** and turn on **Zero Data Retention**.
3. In Vercel: **Settings → Environment Variables**, add `AI_API_KEY` with the key, then redeploy. Scanned receipts now show "Read with AI".
4. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add `AI_API_KEY`.
5. In GitHub: **Actions → Receipt reader score → Run workflow**. The run's Summary page shows rules and AI side by side.

### 9. Run it on your own computer (optional)

```bash
npm install
cp .env.example .env.local   # then paste your values into .env.local
npm run dev                  # open http://localhost:3000
npm test                     # run the unit tests
```
</details>

---

Built by [Sandhya](https://github.com/Sandhyal09). PriceDrop Buddy isn't affiliated with any store; store names belong to their owners.

## The AI assistant skill (Agensi)

[`skill/pricedrop-buddy`](skill/pricedrop-buddy) is a skill in the open SKILL.md format. It teaches an AI assistant to read a receipt and give each item's refund deadline and how to claim it.

- `SKILL.md`: the instructions the assistant follows.
- `references/stores.md` and `references/stores.json`: the store rules, **generated from `src/lib/stores.ts`**. After changing a store rule, run `npm run skill`. The tests fail if you forget.
- `scripts/deadline.py`: exact date math (Python, standard library only). A test checks it gives the same dates as the website for every store.
- [`skill/LISTING.md`](skill/LISTING.md): text for the Agensi listing form. Not part of the skill.

To make the upload zip: `npm run skill`, then `cd skill && zip -r pricedrop-buddy-skill.zip pricedrop-buddy`.

