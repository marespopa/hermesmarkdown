"use client";

import React, { useRef, useState } from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { HiChevronRight, HiOutlineDotsHorizontal } from "react-icons/hi";
import { atom_sidebarCollapsed } from "@/app/atoms/ui-atoms";
import Button from "@/app/components/Button";
import TabContextMenu from "../TabContextMenu";

export interface SectionMenuItem {
  label: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

// A section header's ⋯ menu, in the shared menu look (TabContextMenu).
function SectionMenu({ label, items }: { label: string; items: SectionMenuItem[] }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  return (
    <>
      <Button
        ref={buttonRef}
        variant="unstyled"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={!!position}
        title={label}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setPosition(position ? null : { x: rect.right, y: rect.bottom + 4 });
        }}
        // Shown with the header's hover or keyboard focus, or while open.
        className={`shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md transition-[color,background-color,opacity] focus-visible:opacity-100 ${
          position ? "opacity-100 text-fg bg-black/5 dark:bg-white/10" : "opacity-0 group-hover/section:opacity-100 text-fg-faint hover:text-fg hover:bg-fill"
        }`}
      >
        <HiOutlineDotsHorizontal size={14} aria-hidden="true" />
      </Button>
      {position && (
        <TabContextMenu
          x={position.x}
          y={position.y}
          align="end"
          label={label}
          anchorRef={buttonRef}
          onClose={() => setPosition(null)}
          items={items.map((item) => ({ label: item.label, icon: item.icon, onClick: item.onSelect }))}
        />
      )}
    </>
  );
}

// A titled, collapsible group with no rules around it: its header is a faint
// caption led by a disclosure chevron (always shown: right when
// folded, down when open), and the whole header folds or unfolds it. The ⋯ menu shows on hover or focus.
// Collapsed sections are remembered (atom_sidebarCollapsed, by title);
// `defaultCollapsed` starts one folded until it's opened once.
// `storageKey` names it in the saved collapsed state, the same in every
// language (the English title, as it was saved before titles were translated).
export default function SidebarSection({
  title,
  storageKey,
  menu,
  defaultCollapsed = false,
  children,
}: {
  title: string;
  storageKey: string;
  menu?: SectionMenuItem[];
  defaultCollapsed?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("shell.tree");
  const [collapsed, setCollapsed] = useAtom(atom_sidebarCollapsed);
  const expanded = !(collapsed[storageKey] ?? defaultCollapsed);
  const setExpanded = (next: boolean) => setCollapsed((prev) => ({ ...prev, [storageKey]: !next }));
  return (
    <section aria-label={title} className="-mx-2 flex flex-col px-2 pt-1 pb-2">
      <div className="group/section flex items-center gap-0.5 h-7 pr-1">
        <Button
          variant="unstyled"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="flex flex-1 min-w-0 items-center gap-1.5 h-7 px-1.5 rounded-md text-ui-caption font-normal text-fg-faint select-none transition-colors hover:text-fg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sage"
        >
          <HiChevronRight
            size={12}
            aria-hidden="true"
            className={`shrink-0 text-fg-faint transition-transform duration-layout ease-layout motion-reduce:transition-none ${expanded ? "rotate-90" : ""}`}
          />
          <span className="flex-1 min-w-0 truncate text-left">{title}</span>
        </Button>
        {menu && <SectionMenu label={t("sectionOptions", { name: title })} items={menu} />}
      </div>
      {expanded && <div className="flex flex-col gap-px pt-1">{children}</div>}
    </section>
  );
}
