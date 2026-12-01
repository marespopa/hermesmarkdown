"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAtomValue, useStore } from "jotai";
import { useTranslations } from "next-intl";
import { EditorView } from "@codemirror/view";
import Button from "@/app/components/Button";
import { atom_companionProposals } from "@/app/atoms/companion-atoms";
import { atom_activeFilePath } from "@/app/atoms/atoms";
import { atom_activeEditorView } from "@/app/atoms/ui-atoms";
import type { CompanionProposal } from "./proposal";
import { activityDetail } from "./tools/read-tools";
import { useCompanionProposals } from "./use-companion-proposals";

// The details of an apply that failed or did nothing (use-companion-proposals'
// apply). "save failed" counts as applied: the change is in the open tab and
// saves with the next autosave.
const NOT_APPLIED = new Set(["failed", "not changed", "exists", "refused", "no vault", "stale", "nothing accepted", "read failed", "private", "not found", "needs fixes"]);

function ProposalCard({ proposal, onSelect }: { proposal: CompanionProposal; onSelect: (index: number) => void }) {
  const t = useTranslations("ai.proposal");
  const { setHunkStatus, toggleWalkthroughDetails, discard, apply } = useCompanionProposals();
  const [applying, setApplying] = useState(false);
  const [feedback, setFeedback] = useState("");
  const active = proposal.hunks[proposal.activeHunkIndex];
  const advance = (status: "accepted" | "rejected") => {
    setHunkStatus(proposal.id, active.id, status);
    onSelect(Math.min(proposal.activeHunkIndex + 1, proposal.hunks.length - 1));
  };

  const applyProposal = async () => {
    setApplying(true);
    const result = await apply(proposal);
    // `result.output` is written for the model; the reader gets a line of their own.
    setFeedback(!NOT_APPLIED.has(result.detail)
      ? t("applied", { path: proposal.path })
      : t("notApplied", { reason: result.detail === "stale" ? t("stale", { path: proposal.path }) : activityDetail(result.detail) }));
    setApplying(false);
  };

  return (
    <section className="rounded-xl border border-sage/40 bg-sage-light/20 p-3" aria-label={t("label", { path: proposal.path })}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="truncate text-ui-footnote font-semibold text-fg">{t("title", { path: proposal.path })}</p>
        <span className="shrink-0 text-ui-caption text-fg-faint">{t("hunks", { count: proposal.hunks.length })}</span>
      </div>
      {proposal.summary && <p className="mb-2 text-ui-caption text-fg-muted">{proposal.summary}</p>}
      <div className="mb-3 grid grid-cols-2 gap-2" aria-label={t("comparison")}>
        <div className="min-w-0 rounded-lg bg-surface px-2.5 py-2">
          <p className="mb-1 text-ui-caption font-medium text-fg-faint">{t("current")}</p>
          <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-words font-mono text-ui-caption text-fg-muted">{proposal.baseContent || t("newFile")}</pre>
        </div>
        <div className="min-w-0 rounded-lg bg-sage-light/30 px-2.5 py-2">
          <p className="mb-1 text-ui-caption font-medium text-fg-faint">{t("proposed")}</p>
          <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-words font-mono text-ui-caption text-fg">{proposal.proposedContent || t("empty")}</pre>
        </div>
      </div>
      <div className="rounded-lg bg-surface px-2.5 py-2">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <p className="text-ui-caption font-medium text-fg">{t("step", { index: proposal.activeHunkIndex + 1, total: proposal.hunks.length })}</p>
          <Button variant="small" onClick={() => toggleWalkthroughDetails(proposal.id)}>
            {proposal.showWalkthroughDetails ? t("hideDetails") : t("showRationale")}
          </Button>
        </div>
        {proposal.showWalkthroughDetails && (
          <div className="mb-2 space-y-1 text-ui-caption text-fg-muted">
            <p>{t.rich("rationale", { text: active.explanation || t("noRationale"), b: (chunks) => <strong className="text-fg">{chunks}</strong> })}</p>
            <p>{t.rich("impact", { text: active.impact || t("noImpact"), b: (chunks) => <strong className="text-fg">{chunks}</strong> })}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-1">
          <Button variant="small" isDisabled={proposal.activeHunkIndex === 0} onClick={() => onSelect(proposal.activeHunkIndex - 1)}>{t("previous")}</Button>
          <Button variant="small" isDisabled={proposal.activeHunkIndex === proposal.hunks.length - 1} onClick={() => onSelect(proposal.activeHunkIndex + 1)}>{t("next")}</Button>
          <Button variant="small" aria-pressed={active.status === "accepted"} onClick={() => advance("accepted")}>{t("accept")}</Button>
          <Button variant="small" aria-pressed={active.status === "rejected"} onClick={() => advance("rejected")}>{t("reject")}</Button>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button variant="primary" isDisabled={applying} className="!h-9 !px-3" onClick={() => void applyProposal()}>
          {applying ? t("applying") : t("apply")}
        </Button>
        <Button variant="secondary" isDisabled={applying} className="!h-9 !px-3" onClick={() => discard(proposal.id)}>{t("discard")}</Button>
      </div>
      {feedback && <p className="mt-2 text-ui-caption text-fg-muted" role="status">{feedback}</p>}
    </section>
  );
}

// Session-only review cards are deliberately separate from chat messages:
// tool calls create them, but only the explicit Apply button writes a note.
export default function ProposalReview() {
  const proposals = useAtomValue(atom_companionProposals);
  const store = useStore();
  const { setActiveHunk, setHunkStatus, toggleWalkthroughDetails } = useCompanionProposals();
  const activeProposal = proposals[0];
  const select = useCallback((proposal: CompanionProposal, index: number) => {
    setActiveHunk(proposal.id, index);
    if (store.get(atom_activeFilePath) !== proposal.path) return;
    const view = store.get(atom_activeEditorView);
    const hunk = proposal.hunks[index];
    if (!view || !hunk) return;
    view.dispatch({ effects: EditorView.scrollIntoView(hunk.from, { y: "center" }) });
    view.focus();
  }, [setActiveHunk, store]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!activeProposal || !(event.metaKey || event.ctrlKey) || !event.altKey) return;
      const active = activeProposal.hunks[activeProposal.activeHunkIndex];
      if (!active) return;
      const key = event.key.toLowerCase();
      if (key === "n") select(activeProposal, activeProposal.activeHunkIndex + 1);
      else if (key === "p") select(activeProposal, activeProposal.activeHunkIndex - 1);
      else if (key === "a" || key === "r") {
        setHunkStatus(activeProposal.id, active.id, key === "a" ? "accepted" : "rejected");
        select(activeProposal, Math.min(activeProposal.activeHunkIndex + 1, activeProposal.hunks.length - 1));
      } else if (event.code === "Space") toggleWalkthroughDetails(activeProposal.id);
      else return;
      event.preventDefault();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeProposal, select, setHunkStatus, toggleWalkthroughDetails]);

  if (!proposals.length) return null;
  return <div className="flex flex-col gap-3">{proposals.map((proposal) => <ProposalCard key={proposal.id} proposal={proposal} onSelect={(index) => select(proposal, index)} />)}</div>;
}
