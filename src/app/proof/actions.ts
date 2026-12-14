"use server";

import { createClient, getUser } from "@/lib/supabase/server";
import { aiConfigFromEnv } from "@/lib/ai-receipt";
import { claimFacts, type PurchaseForClaim } from "@/lib/claim-facts";
import { claimMessage, checkRewrite, REWRITE_PROMPT, type Tone } from "@/lib/claim-message";

export type RewriteResult = { ok: true; text: string } | { ok: false; error: string };

const TONES: Tone[] = ["friendly", "short", "firm"];

/**
 * Rewrites the claim message with AI so it sounds natural. The answer is only
 * used if it keeps every amount, the order number and the deadline, and adds
 * nothing new; otherwise the app's own message stays.
 */
export async function rewriteClaim(id: string, now: number | null, tone: string): Promise<RewriteResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Log in again to use this." };

  const config = aiConfigFromEnv(process.env);
  if (!config) return { ok: false, error: "AI writing isn't switched on for this site." };

  const supabase = await createClient();
  const { data } = await supabase
    .from("purchases")
    .select("store_id, store_name, product_name, sku, order_number, price_paid, purchase_date, window_days")
    .eq("id", id)
    .maybeSingle();
  if (!data) return { ok: false, error: "Purchase not found." };

  const price = now !== null && Number.isFinite(now) && now > 0 && now < 100_000 ? Math.round(now * 100) / 100 : null;
  const facts = claimFacts(data as PurchaseForClaim, price);
  const draft = claimMessage(facts, TONES.includes(tone as Tone) ? (tone as Tone) : "friendly");

  const body: Record<string, unknown> = {
    model: config.model,
    temperature: 0.4,
    max_completion_tokens: 600,
    messages: [
      { role: "system", content: REWRITE_PROMPT },
      { role: "user", content: draft },
    ],
  };
  if (config.model.startsWith("openai/gpt-oss")) body.reasoning_effort = "low";

  try {
    const res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(config.timeoutMs),
    });
    if (!res.ok) return { ok: false, error: res.status === 429 ? "The AI is busy. Try again in a minute." : "The AI couldn't answer right now." };
    const out = await res.json();
    const text = checkRewrite(String(out?.choices?.[0]?.message?.content ?? ""), facts);
    return text
      ? { ok: true, text }
      : { ok: false, error: "The AI's version changed a fact, so we kept ours. Try again or use this one." };
  } catch {
    return { ok: false, error: "The AI took too long. Your message below still works." };
  }
}
