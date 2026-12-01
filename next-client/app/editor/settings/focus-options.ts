import type { FocusMode } from "@/app/atoms/ui-atoms";

// The Focus Dimming setting's choices (Settings → Editor and the
// `Focus Dimming: …` palette commands), mildest first: what dims while
// Focus is on.
// Their names are messages (settings.options.focus).
export const FOCUS_OPTIONS: { value: FocusMode }[] = [
  { value: "off" },
  { value: "dim" },
  { value: "sentence" },
];
