"use client";

import { useRouter } from "next/navigation";
import { useSetAtom } from "jotai";
import { useCallback } from "react";
import toast from "react-hot-toast";
import { appT } from "@/app/i18n/app-translator";
import { atom_pendingScrollTarget, resolveFileHandleAtPath } from "@/app/atoms/atoms";
import { useFileSystem } from "@/app/hooks/use-file-system";
import { editorFileHref } from "../utils/editor-url";

/** Opens a file in the editor at a match's line and column. */
export function useOpenMatch() {
  const router = useRouter();
  const { vaultHandle, openFile } = useFileSystem();
  const setPendingScrollTarget = useSetAtom(atom_pendingScrollTarget);

  return useCallback(
    async (path: string, line: number, column?: number) => {
      if (!vaultHandle) return;
      try {
        const handle = await resolveFileHandleAtPath(vaultHandle, path);
        await openFile(handle, path);
        setPendingScrollTarget(column === undefined ? { path, line } : { path, line, column });
        router.push(editorFileHref(path));
      } catch {
        toast.error(appT("pages")("replace.openFailed", { name: path.split("/").pop() ?? path }));
      }
    },
    [vaultHandle, openFile, setPendingScrollTarget, router],
  );
}
