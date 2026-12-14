import Link from "next/link";
import { STORES, daysLeft, formatDate, openHolidays, todayString } from "@/lib/stores";

type Open = { store: string; claimBy: string; days: number };

/** Stores whose holiday price-match window is still open, soonest to close first. */
export function openHolidayWindows(today: string = todayString()): Open[] {
  return STORES.flatMap((s) =>
    openHolidays(s, today).map((h) => ({ store: s.name, claimBy: h.claimBy, days: daysLeft(h.claimBy, today) })),
  ).sort((a, b) => a.days - b.days);
}

function whenText(days: number): string {
  if (days === 0) return "ends today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

/**
 * Countdown banner for holiday price-match windows. Shows nothing outside the
 * holiday season. `covered` is how many of the user's purchases get extra time.
 */
export function HolidayBanner({ covered, cta = true }: { covered?: number; cta?: boolean }) {
  const open = openHolidayWindows();
  if (open.length === 0) return null;
  const first = open[0];

  return (
    <aside
      aria-label="Holiday price match"
      className="mb-8 flex flex-col gap-4 rounded-xl border-2 border-ink bg-sticker p-4 sm:flex-row sm:items-center sm:justify-between"
      style={{ boxShadow: "4px 4px 0 var(--color-ink)" }}
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 rounded-lg bg-ink px-3 py-2 text-center text-paper">
          <p className="font-display text-3xl leading-none font-extrabold">{first.days}</p>
          <p className="text-xs font-bold tracking-wide uppercase">{first.days === 1 ? "day" : "days"}</p>
        </div>
        <div>
          <p className="font-display text-xl font-extrabold">Holiday price match is on</p>
          <ul className="mt-1 text-sm leading-relaxed text-ink">
            {open.map((o) => (
              <li key={o.store}>
                <strong>{o.store}</strong>: claim until {formatDate(o.claimBy)} ({whenText(o.days)})
              </li>
            ))}
          </ul>
          {covered !== undefined && covered > 0 && (
            <p className="mt-1 text-sm font-bold text-refund">
              {covered} of your purchases get this extra time.
            </p>
          )}
        </div>
      </div>
      {cta && (
        <Link href="/scan" className="btn shrink-0 px-5 py-2.5">
          Scan a holiday receipt
        </Link>
      )}
    </aside>
  );
}
