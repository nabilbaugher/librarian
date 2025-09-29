"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDocument } from "@/providers/document-provider";

export default function PacePage(): JSX.Element {
  const {
    documentData,
    wordCount,
    wordIndex,
    isPlaying,
    togglePlayback,
    resetReader,
    wpm,
    setWpm,
    selectedFile,
    pauseAtPeriods,
    togglePauseAtPeriods,
    pauseDurationMs,
    setPauseDurationMs,
  } = useDocument();

  const activeWord = documentData?.words[wordIndex] ?? "";
  const [isSansSerif, setIsSansSerif] = useState(false);

  const formattedWordCount = useMemo(() => {
    if (!wordCount) return "";
    return new Intl.NumberFormat().format(wordCount);
  }, [wordCount]);

  const progress = useMemo(() => {
    if (!wordCount) return 0;
    return Math.min(100, Math.round(((wordIndex + 1) / wordCount) * 100));
  }, [wordCount, wordIndex]);

  return (
    <div className="flex h-full flex-col px-12 pb-12 pt-12">
      <div className="grid h-full grid-rows-[auto_auto_1fr_auto] gap-10">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="flex flex-wrap items-center gap-8">
            <label className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
              Words Per Minute
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={120}
                max={600}
                step={10}
                value={wpm}
                onChange={(event) => setWpm(Number(event.target.value))}
                className="h-1 w-56 cursor-pointer appearance-none rounded-full bg-[var(--panel-border)] accent-[var(--accent)]"
              />
              <span className="text-sm text-[var(--accent-dark)]">
                {wpm} wpm
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
                Reader Font
              </span>
              <div className="flex overflow-hidden rounded-full border border-[var(--panel-border)] bg-[var(--surface-highlight)]">
                <button
                  type="button"
                  onClick={() => setIsSansSerif(false)}
                  className={cn(
                    "px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors",
                    !isSansSerif
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--accent-dark)] hover:bg-[var(--surface-emphasis)]/70"
                  )}
                >
                  Serif
                </button>
                <button
                  type="button"
                  onClick={() => setIsSansSerif(true)}
                  className={cn(
                    "px-4 py-2 text-xs uppercase tracking-[0.18em] transition-colors",
                    isSansSerif
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--accent-dark)] hover:bg-[var(--surface-emphasis)]/70"
                  )}
                >
                  Sans
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
                Sentence Pause
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={togglePauseAtPeriods}
                className={cn(
                  "border-[var(--panel-border)] px-5 py-2 text-xs uppercase tracking-[0.18em]",
                  pauseAtPeriods
                    ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-dark)]"
                    : "text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)]"
                )}
              >
                {pauseAtPeriods ? "Active" : "Off"}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
                Pause Length
              </span>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={50}
                  value={pauseDurationMs}
                  onChange={(event) =>
                    setPauseDurationMs(Number(event.target.value))
                  }
                  disabled={!pauseAtPeriods}
                  className="h-1 w-48 cursor-pointer appearance-none rounded-full bg-[var(--panel-border)] accent-[var(--accent)] disabled:cursor-not-allowed"
                />
                <span className="text-xs uppercase tracking-[0.18em] text-[var(--accent-dark)]">
                  {pauseDurationMs} ms
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <Button
            type="button"
            onClick={togglePlayback}
            disabled={!wordCount}
            className="bg-[var(--accent)] px-6 py-5 text-sm font-medium uppercase tracking-[0.18em] text-white hover:bg-[var(--accent-dark)] disabled:cursor-not-allowed disabled:bg-[var(--panel-border)] disabled:text-[var(--page-foreground-subtle)]"
          >
            {isPlaying ? "Pause" : "Play"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={resetReader}
            disabled={!wordCount}
            className="border-[var(--panel-border)] px-6 py-5 text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)] disabled:cursor-not-allowed disabled:text-[var(--page-foreground-subtle)]"
          >
            Reset
          </Button>
        </div>
        <div
          className={cn(
            "flex items-center justify-center rounded-3xl border border-[var(--panel-border)]/70 bg-[var(--surface-emphasis)]/95 px-8 py-12 text-5xl font-semibold tracking-wide text-[var(--accent-dark)]",
            isSansSerif ? "font-sans" : "font-serif"
          )}
        >
          {wordCount ? activeWord : "Ready"}
        </div>
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
          <span>
            {wordCount > 0
              ? `${wordIndex + 1} / ${formattedWordCount} words`
              : "Upload a PDF to begin"}
          </span>
          {wordCount > 0 && <span>{progress}% complete</span>}
        </div>
      </div>
    </div>
  );
}
