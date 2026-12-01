import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { IconType } from "react-icons";
import {
  HiChevronRight,
  HiFolder,
  HiOutlineCode,
  HiOutlineDatabase,
  HiOutlineDocument,
  HiOutlineDocumentText,
  HiOutlinePhotograph,
} from "react-icons/hi";
import DemoFrame from "./DemoFrame";
import { Line } from "./LandingLoop";

// The files chapter's picture, still: the editor with its sidebar open, drawn
// from the sidebar's own classes and glyphs. Pinned notes lead with the emoji
// picked for them (SidebarPinned), and the Files tree lists notes beside the
// code and images the editor also opens (FileIcon's glyphs, FolderRow's
// folder). The open note sits on the right, as the editor draws it.

// sidebar-classes.ts: SIDEBAR_ITEM_CLASS, SIDEBAR_ITEM_CURRENT_CLASS, SIDEBAR_ICON_CLASS.
const ROW = "flex h-6 items-center gap-1.5 rounded-md px-1.5 sm:h-7 sm:gap-2 sm:px-2";
const CURRENT = "bg-accent/15 text-fg";
const ICON = "shrink-0 text-fg-faint";

// Note names are in the page's language (landing.demo.files); code, config
// and media files keep their names.
type NoteKey = "releasePlan" | "roadmap" | "tasks";
export const PINS: { icon: string; key: NoteKey; current?: boolean }[] = [
  { icon: "🚀", key: "releasePlan", current: true },
  { icon: "🗺️", key: "roadmap" },
  { icon: "✅", key: "tasks" },
];

type TreeFile = { note?: NoteKey; name?: string; Icon: IconType; current?: boolean };
export const TREE: TreeFile[] = [
  { note: "releasePlan", Icon: HiOutlineDocumentText, current: true },
  { note: "roadmap", Icon: HiOutlineDocumentText },
  { name: "build.ts", Icon: HiOutlineCode },
  { name: "config.yaml", Icon: HiOutlineCode },
  { name: "cover.png", Icon: HiOutlinePhotograph },
  { name: "spec.pdf", Icon: HiOutlineDocument },
];

// SidebarSection's header: a faint caption led by its chevron, open.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pb-2 pt-1">
      <div className="flex h-6 items-center gap-1.5 px-1.5 text-fg-faint sm:h-7">
        <HiChevronRight size={11} className="shrink-0 rotate-90" />
        {title}
      </div>
      <div className="flex flex-col gap-px pt-0.5">{children}</div>
    </div>
  );
}

function Sidebar() {
  const t = useTranslations("landing.demo.files");
  return (
    <div className="flex w-[44%] shrink-0 flex-col overflow-hidden border-r border-edge-subtle bg-surface px-1.5 pt-2 font-sans text-[11px] text-fg sm:w-[34%] sm:px-2 sm:pt-3 sm:text-ui-footnote">
      {/* SidebarHeader: the vault's icon and name. */}
      <p className="flex h-7 items-center gap-1.5 px-1.5 font-semibold">
        <HiOutlineDatabase size={14} className={ICON} />
        <span className="truncate">{t("vault")}</span>
      </p>
      <Section title={t("pinned")}>
        {PINS.map((pin) => (
          <p key={pin.key} data-pin className={`${ROW} ${pin.current ? CURRENT : ""}`}>
            <span className="w-[15px] text-center text-[12px] leading-none sm:text-[13px]">{pin.icon}</span>
            <span className="truncate">{t(pin.key)}</span>
          </p>
        ))}
      </Section>
      <Section title={t("files")}>
        <p className={ROW}>
          <HiChevronRight size={11} className={`${ICON} rotate-90`} />
          <HiFolder size={15} className="shrink-0 text-sage" />
          <span className="truncate">{t("folder")}</span>
        </p>
        {TREE.map(({ note, name, Icon, current }) => {
          const fileName = note ? `${t(note)}.md` : name;
          return (
            <p key={fileName} data-file className={`${ROW} pl-5 sm:pl-6 ${current ? CURRENT : ""}`}>
              <Icon size={15} className={ICON} />
              <span className="truncate">{fileName}</span>
            </p>
          );
        })}
      </Section>
    </div>
  );
}

export default function DemoFiles() {
  const t = useTranslations("landing.demo.files");
  const note = (t.raw("note") as string).split("\n");
  return (
    <DemoFrame label={t("label")} sidebar={<Sidebar />}>
      {note.map((text, index) => (
        <Line key={index} text={text} caret={false} />
      ))}
    </DemoFrame>
  );
}
