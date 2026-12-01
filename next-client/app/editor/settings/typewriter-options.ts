import type { TypewriterLevel } from "@/app/atoms/ui-atoms";

// The Typewriter Sound setting's choices (Settings → Editor and the
// `Typewriter Sound: …` palette commands), quietest first.
// Their names are messages (settings.options.typewriter).
export const TYPEWRITER_OPTIONS: { value: TypewriterLevel }[] = [
  { value: "off" },
  { value: "quiet" },
  { value: "normal" },
  { value: "loud" },
];
