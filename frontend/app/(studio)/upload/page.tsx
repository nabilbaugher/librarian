"use client";

import React, { useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useDocument } from "@/providers/document-provider";

export default function UploadPage(): JSX.Element {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { selectedFile, selectFile, setError, error, documentData, wordCount } =
    useDocument();

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = (
    event,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      event.target.value = "";
      return;
    }

    selectFile(file);
    event.target.value = "";
  };

  const formattedWordCount = useMemo(() => {
    if (!wordCount) return "";
    return new Intl.NumberFormat().format(wordCount);
  }, [wordCount]);

  return (
    <div className="flex h-full flex-col gap-16 px-12 py-14">
      <section className="max-w-3xl space-y-6">
        <p className="text-lg leading-relaxed text-[var(--page-foreground-muted)]">
          Select a PDF to populate the studio. Everything stays local to this
          browser window so you can experiment freely.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            type="button"
            onClick={handleChooseFile}
            variant="outline"
            className="border-[var(--accent)] bg-transparent px-6 py-5 text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent-dark)] hover:bg-[var(--accent)] hover:text-white"
          >
            Choose PDF
          </Button>
          {selectedFile && (
            <span className="rounded-full border border-[var(--panel-border)] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
              {selectedFile.name}
            </span>
          )}
        </div>
        {error && (
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
          Tip: you can revisit this view at any time to swap manuscripts.
        </p>
      </section>

      <section className="mt-auto grid gap-6 text-sm text-[var(--page-foreground-muted)]">
        <div className="max-w-2xl border-l border-[var(--panel-border)] pl-6">
          <h3 className="text-xs uppercase tracking-[0.24em] text-[var(--accent-dark)]">
            Suggested Flow
          </h3>
          <ol className="mt-3 space-y-2 text-[0.9rem] leading-relaxed">
            <li>1. Browse the facsimile to orient yourself.</li>
            <li>2. Dive into the parsed view for note-taking.</li>
            <li>3. Finish with the pace trainer to lock things in.</li>
          </ol>
        </div>
        <div className="max-w-2xl border-l border-[var(--panel-border)] pl-6">
          <h3 className="text-xs uppercase tracking-[0.24em] text-[var(--accent-dark)]">
            Privacy Snapshot
          </h3>
          <p className="mt-3 leading-relaxed">
            Uploaded files remain in-memory; closing or refreshing the tab clears
            everything.
          </p>
        </div>
        {documentData && (
          <div className="max-w-2xl border-l border-[var(--panel-border)] pl-6 text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
            <p>{formattedWordCount} words extracted</p>
          </div>
        )}
      </section>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
