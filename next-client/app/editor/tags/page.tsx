"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAtomValue } from "jotai";
import { useLocale, useTranslations } from "next-intl";
import { HiOutlineDocumentText } from "react-icons/hi";
import { atom_fileMetadata } from "@/app/atoms/metadata";
import { atom_noteDisplayItems } from "@/app/atoms/privacy-atoms";
import Button from "@/app/components/Button";
import CountBadge from "@/app/components/CountBadge";
import { useFileSystem } from "@/app/hooks/use-file-system";
import ShellPage from "../components/ShellPage";
import { SIDEBAR_ICON_CLASS, sidebarItemClass } from "../components/sidebar/sidebar-classes";
import { formatModified } from "../components/vault-tree/list-columns";
import { editorFileHref, FILTER_PARAM, replaceUrlParam, TAG_PARAM } from "../utils/editor-url";
import TagHeading from "./TagHeading";
import { NOTE_FILTERS, noteHasTag, noteMatchesFilter } from "./tag-index";
import { useTagIndex } from "./use-tag-index";

// Tags: every tag in the vault with how many notes carry it, and the notes
// of the one you pick, most recently changed first. The pick is in the URL
// (`?tag=release`), so a refresh or a link lands on it, and the page follows
// the URL while open (a pinned tag clicked in the sidebar rewrites it). Only
// notes that listings may show count (atom_noteDisplayItems), so Privacy Mode
// applies to the counts as well as the titles. A note opens in the editor at
// its URL. The chosen tag's heading has a Pin button (TagHeading).
// useSearchParams needs a Suspense boundary in a prerendered route.
export default function TagsPage() {
  return (
    <Suspense fallback={null}>
      <TagsView />
    </Suspense>
  );
}

function TagsView() {
  const t = useTranslations("pages.tags");
  const tShell = useTranslations("shell");
  const locale = useLocale();
  const router = useRouter();
  const { openFile, vaultHandle } = useFileSystem();
  const metadata = useAtomValue(atom_fileMetadata);
  const displayItems = useAtomValue(atom_noteDisplayItems);
  const searchParams = useSearchParams();
  const urlTag = searchParams?.get(TAG_PARAM) ?? null;
  const filterParam = searchParams?.get(FILTER_PARAM);
  // A system filter (the sidebar's All Notes, Untagged, Todo, Today and Archive) lists
  // notes instead of one tag's.
  const filter = NOTE_FILTERS.find((candidate) => candidate === filterParam) ?? null;
  // A pick shows at once; once the URL changes (the pick itself synced, or a
  // pinned tag's link) the URL wins.
  const [picked, setPicked] = useState<{ from: string | null; tag: string | null } | null>(null);
  if (picked && picked.from !== urlTag) setPicked(null);
  const selected = picked && picked.from === urlTag ? picked.tag : urlTag;

  const { tags } = useTagIndex();

  const notes = useMemo(
    () => selected || filter
      ? Object.values(metadata)
          .filter((meta) => displayItems.has(meta.path) && (selected ? noteHasTag(meta, selected) : noteMatchesFilter(meta, filter!)))
          .sort((a, b) => b.modifiedAt - a.modifiedAt)
      : [],
    [metadata, displayItems, selected, filter],
  );

  const pick = (tag: string | null) => {
    setPicked({ from: urlTag, tag });
    replaceUrlParam(FILTER_PARAM, null);
    replaceUrlParam(TAG_PARAM, tag);
  };

  const open = async (path: string) => {
    const handle = metadata[path]?.handle as FileSystemFileHandle | undefined;
    if (!handle) return;
    await openFile(handle, path);
    router.push(editorFileHref(path));
  };

  return (
    <ShellPage title={t("title")} help={{ href: "/documentation/tags-page", label: t("help") }}>
      {!vaultHandle ? (
        <p className="m-8 rounded-xl border border-edge-subtle bg-surface px-4 py-3 text-ui-footnote text-fg-muted">
          {t("noVault")}
        </p>
      ) : tags.length === 0 && !filter ? (
        <p className="m-8 text-ui-footnote text-fg-muted">
          {t.rich("none", { code: (chunks) => <code>{chunks}</code> })}
        </p>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <nav aria-label={t("title")} className="shrink-0 overflow-y-auto custom-scrollbar border-b border-edge-subtle p-2 md:w-60 md:border-b-0 md:border-r max-md:max-h-48">
            {tags.map(({ tag, count }) => (
              <Button
                key={tag}
                variant="unstyled"
                onClick={() => pick(tag === selected ? null : tag)}
                aria-current={tag === selected ? "page" : undefined}
                className={`w-full ${sidebarItemClass(tag === selected)}`}
              >
                <span aria-hidden="true" className={`${SIDEBAR_ICON_CLASS} w-[15px] text-center`}>{"#"}</span>
                <span className="flex-1 min-w-0 truncate">{tag}</span>
                <CountBadge count={count} />
              </Button>
            ))}
          </nav>
          <main className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
            <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8">
              {!selected && !filter ? (
                <p className="text-ui-footnote text-fg-muted">{t("pick")}</p>
              ) : (
                <>
                  {selected ? (
                    <TagHeading tag={selected} hasVault={!!vaultHandle} />
                  ) : (
                    <h1 className="mb-4 text-ui-title-3 font-semibold">{t(`filters.${filter!}`)}</h1>
                  )}
                  {notes.length === 0 ? (
                    <p className="text-ui-footnote text-fg-muted">{selected ? t("noTagged") : t("noFiles")}</p>
                  ) : (
                    <ul aria-label={selected ? t("taggedFiles", { tag: selected }) : t(`filters.${filter!}`)} className="divide-y divide-edge-subtle overflow-hidden rounded-xl border border-edge-subtle bg-surface">
                      {notes.map((meta) => {
                        const display = displayItems.get(meta.path)!;
                        const folder = meta.path.split("/").slice(0, -1).join("/");
                        return (
                          <li key={meta.path}>
                            <Button
                              variant="unstyled"
                              onClick={() => void open(meta.path)}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-fill"
                            >
                              <HiOutlineDocumentText size={16} aria-hidden className="shrink-0 text-fg-faint" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-ui-subhead">{display.title}</span>
                                <span className="block truncate text-ui-caption text-fg-faint">
                                  {[folder, formatModified(meta.modifiedAt, tShell, locale)].filter(Boolean).join(" · ")}
                                </span>
                              </span>
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      )}
    </ShellPage>
  );
}
