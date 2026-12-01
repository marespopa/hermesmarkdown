"use client";

import { useCallback } from "react";
import { appT } from "@/app/i18n/app-translator";
import { useStore } from "jotai";
import type { EditorView } from "@codemirror/view";
import toast from "react-hot-toast";
import { atom_fileMetadata } from "@/app/atoms/metadata";
import { useTemplateDialog } from "@/app/hooks/use-template-dialog";
import { useTemplateNotes } from "@/app/hooks/file-system/use-template-notes";
import { noteDisplayTitle } from "@/app/utils/note-display";
import { templateBody } from "@/app/utils/templates/template-frontmatter";
import type { ExpandedTemplate } from "@/app/utils/templates/template-tokens";
import type { TemplateEntry } from "@/app/utils/templates/template-registry";

import { insertExpandedTemplate } from "../codemirror/slash-menu";

interface UseVaultTemplateInsertOptions {
  viewRef: React.RefObject<EditorView | null>;
  /** Vault path of the note, or "draft". */
  filePath: string;
}

// The template's body only (no frontmatter block), with the caret offset
// moved along; a caret that was inside the frontmatter goes to the end.
function bodyOnly({ text, cursor }: ExpandedTemplate): ExpandedTemplate {
  const body = templateBody(text);
  const removed = text.length - body.length;
  return { text: body, cursor: cursor !== null && cursor >= removed ? cursor - removed : null };
}

// `/template` in the slash menu: pick a vault template, answer its prompts,
// then insert it at the caret. An empty note gets the whole template
// (frontmatter included); otherwise only the body. Called with a
// template (the empty-note quick pills), it skips the picker. In a draft,
// `{{title}}` is the template's name. Selected text
// fills `{{selection}}` and the template replaces it.
export function useVaultTemplateInsert({ viewRef, filePath }: UseVaultTemplateInsertOptions) {
  const store = useStore();
  const { pickTemplate } = useTemplateDialog();
  const { readTemplate, instantiate } = useTemplateNotes();

  return useCallback(async (source?: TemplateEntry) => {
    // Selected text fills `{{selection}}` and is replaced by the template.
    const before = viewRef.current;
    const selection = before ? before.state.sliceDoc(before.state.selection.main.from, before.state.selection.main.to) : "";
    const chosen = source ?? await pickTemplate({ includeBlank: false, title: appT("editor")("hooks.insertTemplate") });
    if (!chosen || typeof chosen === "string") return;
    // A read that takes a moment (a slow disk) says so, rather than leaving
    // the note looking as if nothing happened.
    let notice: string | undefined;
    const noticeTimer = setTimeout(() => { notice = toast.loading(appT("editor")("hooks.inserting", { name: chosen.name })); }, 200);
    let raw: string;
    try {
      raw = await readTemplate(chosen);
    } catch (err: any) {
      console.warn("Failed to read template:", err?.message || err);
      toast.error(appT("files")("create.templateReadFailed", { name: chosen.name }));
      return;
    } finally {
      clearTimeout(noticeTimer);
      if (notice) toast.dismiss(notice);
    }
    const meta = filePath === "draft" ? undefined : store.get(atom_fileMetadata)[filePath];
    // A draft has no name yet: `{{title}}` takes the template's, so the note
    // starts with a real heading ("# Meeting notes"), not a bare `#`.
    const title = meta ? noteDisplayTitle(meta, false) : chosen.name;
    const result = await instantiate(raw, title, appT("editor")("hooks.insert"), selection);
    if (!result) return;
    // The tab may have been switched or closed while the dialogs were open.
    const view = viewRef.current;
    if (!view || !view.dom.isConnected) return;
    const isBlank = view.state.doc.toString().trim() === "";
    const { text, cursor } = isBlank ? result.expanded : bodyOnly(result.expanded);
    insertExpandedTemplate(view, text, cursor);
  }, [pickTemplate, readTemplate, instantiate, filePath, store, viewRef]);
}
