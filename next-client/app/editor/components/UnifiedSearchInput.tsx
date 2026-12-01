"use client";

import React, { useState, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { HiOutlineSearch, HiX } from "react-icons/hi";
import { WORKFLOW_TAGS } from "./constants";
import Button from "@/app/components/Button";
import TagPill from "@/app/components/TagPill";
import { BareInput } from "@/app/components/Input";

interface UnifiedSearchInputProps {
  tokens: string[];
  text: string;
  allTags: string[];
  onTokenAdd: (tag: string) => void;
  onTokenRemove: (tag: string) => void;
  onTextChange: (text: string) => void;
  autoFocus?: boolean;
  placeholder?: string;
  ariaLabel?: string;
}

export default function UnifiedSearchInput({
  tokens,
  text,
  allTags,
  onTokenAdd,
  onTokenRemove,
  onTextChange,
  autoFocus = false,
  placeholder: placeholderProp,
  ariaLabel: ariaLabelProp,
}: UnifiedSearchInputProps) {
  const t = useTranslations("editor.search");
  const placeholder = placeholderProp ?? t("placeholder");
  const ariaLabel = ariaLabelProp ?? t("label");
  const [inputValue, setInputValue]               = useState(text);
  const [tagInputActive, setTagInputActive]       = useState(false);
  const [tagQuery, setTagQuery]                   = useState("");
  const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(0);
  const inputRef    = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync external text resets (e.g. clearing from parent)
  useEffect(() => {
    if (text !== inputValue && !tagInputActive) setInputValue(text);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredSuggestions = React.useMemo(() => {
    if (!tagInputActive) return [];
    if (!tagQuery) return allTags.filter(t => !tokens.includes(t)).slice(0, 6);
    const q = tagQuery.toLowerCase();
    return allTags
      .filter(t => t.toLowerCase().includes(q) && !tokens.includes(t))
      .slice(0, 6);
  }, [tagInputActive, tagQuery, allTags, tokens]);

  const showPopover = tagInputActive && filteredSuggestions.length > 0;
  const hasContent  = inputValue.length > 0 || tokens.length > 0;

  function parseInput(value: string) {
    const hashMatch = value.match(/(^|\s)#([^\s]*)$/);
    if (hashMatch) {
      setTagInputActive(true);
      setTagQuery(hashMatch[2]);
      setSelectedSuggestionIdx(0);
    } else {
      setTagInputActive(false);
      setTagQuery("");
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setInputValue(val);
    parseInput(val);
    const textOnly = val.replace(/(^|\s)#[^\s]*$/, "").trim();
    onTextChange(textOnly);
  }

  function commitSuggestion(tag: string) {
    onTokenAdd(tag);
    const cleaned = inputValue.replace(/(^|\s)#[^\s]*$/, "").trimEnd();
    setInputValue(cleaned);
    onTextChange(cleaned.trim());
    setTagInputActive(false);
    setTagQuery("");
    inputRef.current?.focus();
  }

  function handleClearAll() {
    setInputValue("");
    onTextChange("");
    tokens.forEach(t => onTokenRemove(t));
    setTagInputActive(false);
    setTagQuery("");
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (showPopover) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedSuggestionIdx(i => Math.min(i + 1, filteredSuggestions.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedSuggestionIdx(i => Math.max(i - 1, 0));
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const best = filteredSuggestions[selectedSuggestionIdx] ?? filteredSuggestions[0];
        if (best) { commitSuggestion(best); return; }
      }
      if (e.key === "Escape") {
        setTagInputActive(false);
        setTagQuery("");
        return;
      }
    }

    if (e.key === "Backspace" && inputValue === "" && tokens.length > 0) {
      onTokenRemove(tokens[tokens.length - 1]);
      return;
    }
  }

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setTagInputActive(false);
        setTagQuery("");
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">

      {/* ── Zone 1: Text input ─────────────────────────────────────────
          Fixed height — always 44px on mobile for a comfortable touch target,
          36px on sm+. Never grows, never shifts.                       */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={[
          "flex items-center h-11 sm:h-9 px-3 gap-2 cursor-text",
          // The field look (field-styles.ts), on the wrapper around the input.
          "rounded-[10px] bg-fill",
          "focus-within:ring-2 focus-within:ring-accent/25",
          "transition-[background-color,box-shadow] duration-150",
        ].join(" ")}
      >
        <HiOutlineSearch
          size={15}
          className="shrink-0 text-stone"
          aria-hidden
        />

        <BareInput
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={ariaLabel}
          className={[
            "flex-1 min-w-0 bg-transparent outline-none focus-visible:outline-none border-none",
            "text-[13px] sm:text-xs leading-none",
            "text-fg",
            "placeholder:text-fg-faint",
            "caret-sage",
          ].join(" ")}
        />

        {/* Clear — always in DOM so width is reserved, no layout shift */}
        <Button variant="unstyled"
          tabIndex={-1}
          onMouseDown={(e) => { e.preventDefault(); handleClearAll(); }}
          aria-label={t("clear")}
          className={[
            "shrink-0 w-4 h-4 flex items-center justify-center",
            "rounded-full",
            "text-fg-faint hover:text-fg",
            "bg-fill-hover hover:bg-fill-press",
            "transition-all duration-150",
            hasContent ? "opacity-100" : "opacity-0 pointer-events-none",
          ].join(" ")}
        >
          <HiX size={8} />
        </Button>
      </div>

      {/* ── Zone 2: Active tag filters ─────────────────────────────────
          Only rendered when tags are selected so text input always has
          full width. Both zones are simultaneously readable.           */}
      {tokens.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap px-0.5 text-ui-caption">
          {tokens.map((token) => (
            <TagPill
              key={token}
              tag={token}
              className="shrink-0 gap-1 pr-[0.25em]"
              trailing={
                <Button variant="unstyled"
                  tabIndex={-1}
                  onMouseDown={(e) => { e.preventDefault(); onTokenRemove(token); }}
                  className="w-3.5 h-3.5 flex items-center justify-center rounded-full text-fg-faint hover:text-fg transition-colors"
                  aria-label={t("removeTag", { tag: token })}
                >
                  <HiX size={8} />
                </Button>
              }
            />
          ))}

          <Button variant="unstyled"
            onMouseDown={(e) => { e.preventDefault(); tokens.forEach(t => onTokenRemove(t)); }}
            className="ml-auto text-ui-caption text-stone hover:text-ink-muted dark:hover:text-ink-dark transition-colors"
          >
            {t("clearFilters")}
          </Button>
        </div>
      )}

      {/* ── Tag suggestion popover ────────────────────────────────────── */}
      {showPopover && (
        <div className="absolute top-[calc(theme(spacing.11)+theme(spacing.1))] sm:top-[calc(theme(spacing.9)+theme(spacing.1))] left-0 right-0 z-50 glass-panel rounded-xl py-1 overflow-hidden">
          {filteredSuggestions.map((tag, idx) => (
            <Button variant="unstyled"
              key={tag}
              onMouseDown={(e) => { e.preventDefault(); commitSuggestion(tag); }}
              className={[
                "w-full flex items-center gap-2.5 px-3.5 py-2.5 sm:py-2",
                "text-[13px] font-medium text-left",
                "transition-colors duration-100",
                idx === selectedSuggestionIdx
                  ? "bg-sage/10 text-sage dark:text-sage"
                  : "text-ink-muted dark:text-stone hover:bg-paper-softgray dark:hover:bg-paper-dark-surface/60",
              ].join(" ")}
            >
              <TagPill tag={tag} />
              {WORKFLOW_TAGS.includes(tag) && (
                <span className="ml-auto text-ui-caption opacity-50">{t("workflow")}</span>
              )}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
