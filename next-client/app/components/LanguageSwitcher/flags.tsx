import type { Locale } from "@/app/i18n/config";

// Small flags drawn as SVG, so they look the same on every system (Windows
// shows emoji flags as two letters). About 16×12, with a hairline edge so
// the white stripes hold on a white page.

function UsFlag() {
  const stripe = 12 / 13;
  return (
    <svg viewBox="0 0 16 12" aria-hidden="true" className="h-3 w-4 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-black/10 dark:ring-white/15">
      <rect width="16" height="12" fill="#FFFFFF" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={i * 2 * stripe} width="16" height={stripe} fill="#B22234" />
      ))}
      <rect width="6.4" height={stripe * 7} fill="#3C3B6E" />
      {[1.1, 2.7, 4.3].flatMap((x) =>
        [1.2, 3.2, 5.2].map((y) => <circle key={`${x}-${y}`} cx={x + (y === 3.2 ? 0.8 : 0)} cy={y} r="0.38" fill="#FFFFFF" />),
      )}
    </svg>
  );
}

function DeFlag() {
  return (
    <svg viewBox="0 0 16 12" aria-hidden="true" className="h-3 w-4 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-black/10 dark:ring-white/15">
      <rect width="16" height="4" fill="#000000" />
      <rect y="4" width="16" height="4" fill="#DD0000" />
      <rect y="8" width="16" height="4" fill="#FFCE00" />
    </svg>
  );
}

/** The flag shown beside a language: the US flag for English, Germany's for German. */
export function Flag({ locale }: { locale: Locale }) {
  return locale === "de" ? <DeFlag /> : <UsFlag />;
}
