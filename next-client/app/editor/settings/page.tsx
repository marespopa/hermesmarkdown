"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HiOutlineColorSwatch, HiOutlineFolder, HiOutlinePencilAlt, HiOutlineAdjustments, HiOutlineLightningBolt } from "react-icons/hi";
import Button from "@/app/components/Button";
import AiSettings from "./sections/AiSettings";
import AppearanceSettings from "./sections/AppearanceSettings";
import EditorSettings from "./sections/EditorSettings";
import FilesSettings from "./sections/FilesSettings";
import GuideSettings from "./sections/GuideSettings";
import LanguageSetting from "./sections/LanguageSetting";
import ProfileSettings from "./sections/ProfileSettings";
import ShellPage from "../components/ShellPage";
import { readUrlParam, replaceUrlParam, SECTION_PARAM } from "../utils/editor-url";

// Settings, one section at a time, picked from a row of tabs under the title
// bar (no sidebar, on any screen); the open one is in the URL
// (`?section=editor`), so a refresh or a link lands on it.
const SettingsPage = () => {
  const t = useTranslations("settings");

  const sections = [
    {
      id: "appearance",
      label: t("sections.appearance"),
      icon: HiOutlineColorSwatch,
      content: <AppearanceSettings />,
    },
    {
      id: "editor",
      label: t("sections.editor"),
      icon: HiOutlinePencilAlt,
      content: <EditorSettings />,
    },
    {
      id: "files",
      label: t("sections.files"),
      icon: HiOutlineFolder,
      content: <FilesSettings />,
    },
    {
      id: "ai",
      label: t("sections.ai"),
      icon: HiOutlineLightningBolt,
      content: <AiSettings />,
    },
    {
      id: "general",
      label: t("sections.general"),
      icon: HiOutlineAdjustments,
      // Language, your name and data first, then help and about.
      content: (
        <>
          <LanguageSetting />
          <ProfileSettings />
          <GuideSettings />
        </>
      ),
    },
  ];

  const [activeSection, setActiveSection] = useState(sections[0].id);
  const active = sections.find((s) => s.id === activeSection) ?? sections[0];

  // Read after mount: the URL doesn't exist on the server.
  useEffect(() => {
    const fromUrl = readUrlParam(SECTION_PARAM);
    if (fromUrl && sections.some((s) => s.id === fromUrl)) setActiveSection(fromUrl);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openSection = (id: string) => {
    setActiveSection(id);
    replaceUrlParam(SECTION_PARAM, id === sections[0].id ? null : id);
  };

  return (
    <ShellPage title={t("title")} help={{ href: "/documentation/appearance", label: t("help") }}>
    <div className="flex min-h-0 flex-1 flex-col">
      {/* The sections as a row of tabs at every width, in line with the
          content column below; it scrolls sideways on a narrow screen. */}
      <div className="shrink-0 border-b border-edge-subtle">
        <nav aria-label={t("sectionsLabel")} className="mx-auto flex w-full max-w-5xl gap-0.5 overflow-x-auto px-3 py-2 sm:px-8 lg:px-10 xl:px-14">
          {sections.map((s) => {
            const Icon = s.icon;
            const isActive = s.id === activeSection;
            return (
              <Button
                variant="unstyled"
                key={s.id}
                onClick={() => openSection(s.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-8 shrink-0 items-center gap-2 px-2.5 rounded-lg text-ui-subhead font-medium transition-colors focus:outline-none ${
                  isActive
                    ? "bg-fill-hover text-fg"
                    : "text-fg-muted hover:bg-fill hover:text-fg"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                {s.label}
              </Button>
            );
          })}
        </nav>
      </div>

      <main className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
          <h2 className="mb-5 text-ui-title-2 font-semibold tracking-tight">{active.label}</h2>
          {active.content}
        </div>
      </main>
    </div>
    </ShellPage>
  );
};

export default SettingsPage;
