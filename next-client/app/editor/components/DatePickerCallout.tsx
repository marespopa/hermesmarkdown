"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { IoClose } from "react-icons/io5";
import DialogModal from "../../components/DialogModal/DialogModal";
import Button from "../../components/Button";

interface DatePickerCalloutProps {
  isOpen: boolean;
  initialDate: Date;
  /** The time of an ISO datetime, shown read-only; picking a day keeps it. */
  keptTime?: string;
  onSelectDate: (date: Date) => void;
  onClose: () => void;
}

export default function DatePickerCallout({
  isOpen,
  initialDate,
  keptTime,
  onSelectDate,
  onClose,
}: DatePickerCalloutProps) {
  const t = useTranslations("editor.date");
  const locale = useLocale();
  const validInitialDate = useMemo(
    () => (isNaN(initialDate.getTime()) ? new Date() : initialDate),
    [initialDate],
  );

  const [viewDate, setViewDate] = useState(
    () => new Date(validInitialDate.getFullYear(), validInitialDate.getMonth(), 1),
  );
  const [focusedDate, setFocusedDate] = useState<Date>(validInitialDate);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFocusedDate(validInitialDate);
    setViewDate(new Date(validInitialDate.getFullYear(), validInitialDate.getMonth(), 1));
  }, [validInitialDate]);

  useEffect(() => {
    if (isOpen) {
      // Let the dialog render first, then focus the calendar grid for arrow-key nav
      const id = setTimeout(() => containerRef.current?.focus(), 0);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const newDate = new Date(focusedDate);
    let handled = false;
    switch (e.key) {
      case "ArrowRight": newDate.setDate(newDate.getDate() + 1); handled = true; break;
      case "ArrowLeft":  newDate.setDate(newDate.getDate() - 1); handled = true; break;
      case "ArrowDown":  newDate.setDate(newDate.getDate() + 7); handled = true; break;
      case "ArrowUp":    newDate.setDate(newDate.getDate() - 7); handled = true; break;
      case "Enter":
        e.preventDefault();
        onSelectDate(focusedDate);
        return;
    }
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
      setFocusedDate(newDate);
      if (newDate.getMonth() !== viewDate.getMonth() || newDate.getFullYear() !== viewDate.getFullYear()) {
        setViewDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
      }
    }
  };

  // Month and weekday names in the app's language (the grid starts on Sunday;
  // 2026-11-29 is one).
  const monthNames = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { month: "long" });
    return Array.from({ length: 12 }, (_, month) => format.format(new Date(2026, month, 1)));
  }, [locale]);
  const weekdayLetters = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
    return Array.from({ length: 7 }, (_, day) => format.format(new Date(2026, 10, 29 + day)));
  }, [locale]);

  const daysInMonth = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
    for (let i = 1; i <= lastDay; i++) days.push(i);
    return days;
  }, [viewDate]);

  const changeMonth = (offset: number) => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
  };

  const handleQuickAction = (type: "today" | "tomorrow" | "nextWeek" | "nextMonth") => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (type === "today") {
      onSelectDate(today);
      return;
    }
    if (type === "tomorrow") {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      onSelectDate(tomorrow);
      return;
    }

    const target = new Date(focusedDate);
    target.setHours(0, 0, 0, 0);
    if (type === "nextWeek") target.setDate(target.getDate() + 7);
    if (type === "nextMonth") target.setMonth(target.getMonth() + 1);

    setFocusedDate(target);
    // Ensure the calendar view follows the new focused date
    if (
      target.getMonth() !== viewDate.getMonth() ||
      target.getFullYear() !== viewDate.getFullYear()
    ) {
      setViewDate(new Date(target.getFullYear(), target.getMonth(), 1));
    }
  };

  return (
    <DialogModal isOpened={isOpen} onClose={onClose} hideCloseButton>
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex flex-col">
            <span className="font-bold text-ui-callout text-ink-light dark:text-ink-dark">
              {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>
            {keptTime && (
              <span className="text-ui-caption text-stone">{t("keepsTime", { time: keptTime })}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="icon"
              onClick={() => changeMonth(-1)}
              aria-label={t("previousMonth")}
              className="p-1 h-8 w-8 flex items-center justify-center hover:bg-paper-softgray dark:hover:bg-paper-dark-surface rounded-full transition-colors"
            >
              <HiChevronLeft className="w-5 h-5 text-sage" />
            </Button>
            <Button
              variant="icon"
              onClick={() => changeMonth(1)}
              aria-label={t("nextMonth")}
              className="p-1 h-8 w-8 flex items-center justify-center hover:bg-paper-softgray dark:hover:bg-paper-dark-surface rounded-full transition-colors"
            >
              <HiChevronRight className="w-5 h-5 text-sage" />
            </Button>
            <Button
              variant="close"
              onClick={onClose}
              aria-label={t("close")}
              className="ml-1"
            >
              <IoClose size={20} aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1 mb-2 text-center">
          {weekdayLetters.map((d, idx) => (
            <div key={idx} className="text-ui-caption font-medium text-stone uppercase h-6 flex items-center justify-center">
              {d}
            </div>
          ))}
          {daysInMonth.map((day, idx) => {
            const isFocused = day !== null &&
              day === focusedDate.getDate() &&
              viewDate.getMonth() === focusedDate.getMonth() &&
              viewDate.getFullYear() === focusedDate.getFullYear();
            const isSelected = day !== null &&
              day === validInitialDate.getDate() &&
              viewDate.getMonth() === validInitialDate.getMonth() &&
              viewDate.getFullYear() === validInitialDate.getFullYear();

            return (
              <div
                key={idx}
                onClick={() => day !== null && onSelectDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), day))}
                className={`
                  h-9 flex items-center justify-center text-ui-callout rounded-full transition-all
                  ${day !== null ? "cursor-pointer hover:bg-paper-softgray dark:hover:bg-paper-dark-surface" : ""}
                  ${isFocused && !isSelected ? "ring-2 ring-sage ring-inset" : ""}
                  ${isSelected ? "bg-sage text-white font-bold" : "text-ink-light dark:text-ink-dark"}
                `}
              >
                {day ?? ""}
              </div>
            );
          })}
        </div>

        {/* Quick actions */}
        <div className="border-t border-beige-light dark:border-clay pt-3 mt-1">
          <div className="flex flex-wrap gap-2 justify-center">
            {(["today", "tomorrow", "nextWeek", "nextMonth"] as const).map((action) => (
              <Button
                key={action}
                variant="bare"
                onClick={() => handleQuickAction(action)}
                className="text-ui-footnote py-1.5 px-3 bg-paper-softgray dark:bg-paper-dark-surface border border-edge hover:border-fg-faint hover:text-fg rounded-full transition-all font-medium text-ink-muted dark:text-stone"
              >
                {{ today: t("today"), tomorrow: t("tomorrow"), nextWeek: t("nextWeek"), nextMonth: t("nextMonthShort") }[action]}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </DialogModal>
  );
}
