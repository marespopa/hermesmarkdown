import { StateEffect } from "@codemirror/state";

/**
 * Sent when the app's language changes (find-replace.ts's follower): a
 * widget plugin that caches its words can rebuild its decorations on it.
 * Widgets otherwise read their words (`appT`) whenever they draw.
 */
export const appLanguageChanged = StateEffect.define<null>();
