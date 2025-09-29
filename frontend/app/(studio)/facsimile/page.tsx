"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useDocument } from "@/providers/document-provider";

export default function FacsimilePage(): JSX.Element {
  const router = useRouter();
  const { objectUrl, selectedFile } = useDocument();

  return (
    <div className="flex h-full flex-col px-12 pb-12 pt-12">
      <div className="relative h-full overflow-hidden rounded-2xl border border-[var(--panel-border)]/70 bg-[var(--surface-raised)]/90 shadow-inner">
        {!objectUrl && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-[var(--page-foreground-muted)]">
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--accent-dark)]">
              No Manuscript Yet
            </span>
            <p>Upload a PDF to unlock the facsimile reader.</p>
          </div>
        )}
        {objectUrl && (
          <iframe title="PDF preview" src={objectUrl} className="h-full w-full" />
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/upload")}
          className="absolute bottom-6 right-6 border-[var(--panel-border)] bg-[var(--surface-highlight)]/80 text-xs uppercase tracking-[0.18em] text-[var(--accent-dark)] backdrop-blur hover:bg-[var(--surface-highlight)]"
        >
          {selectedFile ? "Replace PDF" : "Choose PDF"}
        </Button>
      </div>
    </div>
  );
}
