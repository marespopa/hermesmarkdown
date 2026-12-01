"use client";

import React from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { atom_privacyLevel } from "@/app/atoms/privacy-atoms";
import { normalizePrivacyLevel, type PrivacyLevel } from "@/app/utils/note-display";
import { SegmentedControl, SettingGroup, SettingItem } from "../components/SettingControls";


// Settings → Files → Privacy: how private notes appear in the pinned notes, the
// command palette's quick open and the Tasks page.
export default function PrivacyModeSetting() {
  const t = useTranslations("settings.files");
  const [privacyLevel, setPrivacyLevel] = useAtom(atom_privacyLevel);
  const options: { label: string; value: PrivacyLevel }[] = [
    { label: t("privacyMask"), value: "show_title" },
    { label: t("privacyHide"), value: "hidden" },
  ];

  return (
    <SettingGroup title={t("privacyGroup")}>
      <SettingItem
        label={t("privacyMode")}
        description={t("privacyModeDescription")}
        layout="stack"
        control={
          <SegmentedControl
            options={options}
            value={normalizePrivacyLevel(privacyLevel)}
            onChange={setPrivacyLevel}
          />
        }
      />
    </SettingGroup>
  );
}
