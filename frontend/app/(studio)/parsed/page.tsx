"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import { useDocument } from "@/providers/document-provider";

export default function ParsedPage(): JSX.Element {
  const { documentData, selectedFile, isUploading } = useDocument();

  return (
    <div className="flex h-full flex-col px-12 pb-12 pt-12">
      <div className="relative h-full overflow-hidden rounded-2xl border border-[var(--panel-border)]/70 bg-[var(--surface-emphasis)]/90">
        <span className="absolute left-6 top-6 rounded-full border border-[var(--panel-border)] px-3 py-1 text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
          {isUploading ? "Parsing…" : selectedFile?.name ?? "No PDF"}
        </span>
        {!documentData && (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-10 text-center text-sm text-[var(--page-foreground-muted)]">
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--accent-dark)]">
              Awaiting Transcription
            </span>
            <p>Once the PDF is parsed, the cleaned markdown will appear here.</p>
          </div>
        )}
        {documentData && (
          <div className="markdown-content h-full overflow-y-auto px-10 py-10 font-sans text-[0.98rem] leading-7 text-[var(--page-foreground)]">
            <ReactMarkdown>
              {documentData.markdown || "No text extracted."}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
