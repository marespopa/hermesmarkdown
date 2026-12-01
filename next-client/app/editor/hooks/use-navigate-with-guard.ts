import { useCallback, useState } from "react";
import { appT } from "@/app/i18n/app-translator";
import type React from "react";
import { useRouter } from "next/navigation";
import { useStore } from "jotai";
import { atom_content, atom_lastSavedContent } from "@/app/atoms/atoms";
import { useDialog } from "@/app/hooks/use-dialog";

// Navigates away from the editor, first offering "Save & Leave" / "Discard"
// when the active note has unsaved changes. `navigatingLabel` drives the
// full-screen "<Label>..." overlay while the route loads.
export function useNavigateWithGuard(saveRef: React.RefObject<() => Promise<void>>) {
  const router = useRouter();
  const dialog = useDialog();
  // Read when navigating, not subscribed: the editor page would re-render on every keystroke.
  const store = useStore();
  const [navigatingLabel, setNavigatingLabel] = useState<string | null>(null);

  const navigateWithGuard = useCallback(async (path: string, label: string) => {
    const content = store.get(atom_content);
    const isDirty = content !== store.get(atom_lastSavedContent) && content.trim() !== "";
    if (!isDirty) {
      setNavigatingLabel(label);
      router.push(path);
      return;
    }
    const choice = await dialog.select(
      appT("editor")("hooks.unsavedBody"),
      [
        { label: appT("editor")("hooks.saveAndLeave"), value: "save" },
        { label: appT("editor")("hooks.discard"), value: "discard" },
      ],
      appT("editor")("hooks.unsavedTitle")
    );
    if (choice === "save") {
      await saveRef.current();
      setNavigatingLabel(label);
      router.push(path);
    } else if (choice === "discard") {
      setNavigatingLabel(label);
      router.push(path);
    }
  }, [store, router, dialog, saveRef]);

  return { navigateWithGuard, navigatingLabel };
}
