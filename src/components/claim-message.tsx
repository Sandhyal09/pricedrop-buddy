"use client";

import { useState, useTransition } from "react";
import { rewriteClaim } from "@/app/proof/actions";
import type { Tone } from "@/lib/claim-message";

const TONES: { id: Tone; label: string }[] = [
  { id: "friendly", label: "Friendly" },
  { id: "short", label: "Short" },
  { id: "firm", label: "Firm" },
];

/**
 * The ready-to-send claim message: pick a tone, copy it, or let AI reword it.
 * Messages for each tone are written on the server from the purchase's facts.
 */
export function ClaimMessage({
  id,
  now,
  messages,
  script,
  howToClaim,
  aiEnabled,
}: {
  id: string;
  now: number | null;
  messages: Record<Tone, string>;
  script: string[];
  howToClaim: string;
  aiEnabled: boolean;
}) {
  const [tone, setTone] = useState<Tone>("friendly");
  const [text, setText] = useState(messages.friendly);
  const [aiUsed, setAiUsed] = useState(false);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  function pick(t: Tone) {
    setTone(t);
    setText(messages[t]);
    setAiUsed(false);
    setNote("");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNote("Copy didn't work here. Select the text and copy it yourself.");
    }
  }

  function rewrite() {
    setNote("");
    start(async () => {
      const r = await rewriteClaim(id, now, tone);
      if (r.ok) {
        setText(r.text);
        setAiUsed(true);
      } else setNote(r.error);
    });
  }

  return (
    <section id="message" className="mt-6 scroll-mt-6 rounded-lg bg-paper p-5 print:hidden" aria-labelledby="msg-h">
      <h2 id="msg-h" className="font-display text-2xl font-extrabold tracking-tight">
        Your claim message
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{howToClaim} Paste this into the chat, or read the in-store script below.</p>

      {now === null && (
        <p className="mt-3 rounded-lg border-2 border-sticker bg-sticker-soft px-3 py-2 text-sm font-semibold">
          Check today&apos;s price first, then enter it in the box below this section. The message will fill in the
          amounts for you.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Tone">
        {TONES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => pick(t.id)}
            aria-pressed={tone === t.id}
            className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-bold ${
              tone === t.id ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-sticker-soft"
            }`}
          >
            {t.label}
          </button>
        ))}
        {aiUsed && <span className="text-sm font-bold text-refund">Reworded by AI · facts checked</span>}
      </div>

      <label htmlFor="claim-text" className="sr-only">
        Claim message
      </label>
      <textarea
        id="claim-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={tone === "short" ? 7 : 6}
        className="input mt-3 min-h-64 font-receipt text-sm leading-relaxed sm:min-h-0"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className="btn px-5 py-2.5">
          {copied ? "Copied!" : "Copy message"}
        </button>
        {aiEnabled && now !== null && (
          <button type="button" onClick={rewrite} disabled={pending} className="btn-ghost px-5 py-2.5">
            {pending ? "Rewording…" : "Reword with AI"}
          </button>
        )}
        {note && (
          <p role="status" className="text-sm text-ink-soft">
            {note}
          </p>
        )}
      </div>

      <h3 className="mt-6 text-lg font-bold">At the store</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-ink">
        {script.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  );
}
