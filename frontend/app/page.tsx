"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

type ExtractedDocument = {
  markdown: string;
  plain_text: string;
  words: string[];
};

type ViewMode = "pdf" | "markdown";

type Theme = "light" | "dark";

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: "pdf", label: "Facsimile" },
  { id: "markdown", label: "Parsed" },
];

export default function Home(): JSX.Element {
  const [theme, setTheme] = useState<Theme>("light");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("pdf");
  const [documentData, setDocumentData] = useState<ExtractedDocument | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [wpm, setWpm] = useState(220);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const wordCount = documentData?.words.length ?? 0;
  const activeWord = documentData?.words[wordIndex] ?? "";

  useEffect(() => {
    if (!objectUrl) return;
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  useEffect(() => {
    setWordIndex(0);
    setIsPlaying(false);
  }, [documentData?.plain_text]);

  useEffect(() => {
    if (!isPlaying || !wordCount) {
      return;
    }

    const msPerWord = Math.max(60000 / wpm, 40);
    const timer = window.setInterval(() => {
      setWordIndex((prev) => {
        if (prev >= wordCount - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, msPerWord);

    return () => window.clearInterval(timer);
  }, [isPlaying, wordCount, wpm]);

  const progress = useMemo(() => {
    if (!wordCount) return 0;
    return Math.min(100, Math.round(((wordIndex + 1) / wordCount) * 100));
  }, [wordCount, wordIndex]);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const stored = window.localStorage.getItem("librarian-theme");
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
      return;
    }

    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    setTheme(prefersDark ? "dark" : "light");
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    document.body.classList.toggle("theme-dark", theme === "dark");

    if (typeof window !== "undefined") {
      window.localStorage.setItem("librarian-theme", theme);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const fetchExtractedDocument = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    setError(null);

    try {
      const response = await fetch(`${BACKEND_URL}/api/extract`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || "Failed to parse document");
      }

      const payload: ExtractedDocument = await response.json();
      setDocumentData(payload);
    } catch (err) {
      setDocumentData(null);
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = (
    event,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }

    setSelectedFile(file);
    setViewMode("pdf");
    setDocumentData(null);
    setError(null);
    setIsPlaying(false);
    setWordIndex(0);

    const url = URL.createObjectURL(file);
    setObjectUrl(url);

    void fetchExtractedDocument(file);
  };

  const handleResetReader = () => {
    setWordIndex(0);
    setIsPlaying(false);
  };

  const togglePlayback = () => {
    if (!wordCount) return;
    setIsPlaying((prev) => !prev);
  };

  const formattedWordCount = useMemo(() => {
    if (!wordCount) return "";
    return new Intl.NumberFormat().format(wordCount);
  }, [wordCount]);

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto max-w-6xl px-6 pt-12 space-y-10">
        <header className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
            <div className="flex flex-col gap-3">
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent-dark)]">
                Librarian
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-[var(--accent-dark)] sm:text-5xl">
                A calmer way to digest research papers.
              </h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--panel-border)] bg-[var(--surface-emphasis)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[var(--accent-dark)] shadow-sm transition hover:bg-[var(--surface-highlight)]"
            >
              {theme === "light" ? "Night Mode" : "Day Mode"}
            </button>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--page-foreground-muted)] text-center sm:text-left">
            Upload a PDF to explore two complementary reading experiences: the
            original facsimile and a parsed view designed for focused study. Use
            the pace trainer to rehearse critical passages word by word.
          </p>
        </header>

        <section className="rounded-3xl border border-[var(--panel-border)] bg-[var(--panel-background)] backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                Upload
              </h2>
              <p className="text-sm text-[var(--page-foreground-muted)]">
                Drop a PDF to begin or browse your library.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleChooseFile}
                className="rounded-full border border-[var(--accent)] bg-transparent px-5 py-2 text-sm font-medium text-[var(--accent-dark)] transition hover:bg-[var(--accent)] hover:text-white"
              >
                Select PDF
              </button>
              {selectedFile && (
                <div className="flex items-center text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
                  {selectedFile.name}
                </div>
              )}
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          {error && (
            <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-3xl border border-[var(--panel-border)] bg-[var(--panel-background)] backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.08)] lg:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                Reading Room
              </h2>
              <div className="flex gap-2 rounded-full border border-[var(--panel-border)] bg-[var(--surface-translucent)] p-1 text-xs uppercase tracking-[0.18em] text-[var(--accent-dark)]">
                {VIEW_MODES.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className={`rounded-full px-4 py-2 transition ${viewMode === id ? "bg-[var(--accent)] text-white" : "hover:bg-[var(--surface-highlight)]"}`}
                    disabled={!objectUrl || (id === "markdown" && !documentData)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {isUploading && (
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
                Parsing manuscript…
              </p>
            )}

            <div className="mt-4 h-[480px] overflow-hidden rounded-2xl border border-[var(--panel-border)] bg-[var(--surface-raised)] shadow-inner">
              {!objectUrl && (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-[var(--page-foreground-muted)]">
                  <span className="text-xs uppercase tracking-[0.25em] text-[var(--accent-dark)]">
                    Awaiting Manuscript
                  </span>
                  <p>
                    Choose a PDF to reveal both the original layout and a
                    study-ready transcription.
                  </p>
                </div>
              )}

              {objectUrl && viewMode === "pdf" && (
                <iframe
                  title="PDF preview"
                  src={objectUrl}
                  className="h-full w-full"
                />
              )}

              {objectUrl && viewMode === "markdown" && (
                <div className="h-full overflow-y-auto px-8 py-6 font-sans text-[0.95rem] leading-7 text-[var(--page-foreground)]">
                  {isUploading && !documentData && (
                    <p className="text-sm text-[var(--page-foreground-subtle)]">
                      Parsing document…
                    </p>
                  )}
                  {documentData && (
                    <ReactMarkdown className="markdown-content">
                      {documentData.markdown || "No text extracted."}
                    </ReactMarkdown>
                  )}
                </div>
              )}
            </div>
          </article>

          <aside className="rounded-3xl border border-[var(--panel-border)] bg-[var(--panel-background)] backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                Pace Trainer
              </h2>
              {wordCount > 0 && (
                <span className="text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
                  {progress}% Complete
                </span>
              )}
            </div>

            <div className="mt-6 flex h-32 items-center justify-center rounded-2xl border border-[var(--panel-border)] bg-[var(--surface-emphasis)] text-4xl font-semibold tracking-wide text-[var(--accent-dark)]">
              {wordCount ? activeWord : "Start"}
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
                  Words Per Minute
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="range"
                    min={120}
                    max={600}
                    step={10}
                    value={wpm}
                    onChange={(event) => setWpm(Number(event.target.value))}
                    className="h-1 w-full cursor-pointer appearance-none rounded-full bg-[var(--panel-border)] accent-[var(--accent)]"
                  />
                  <span className="w-16 text-right text-sm text-[var(--accent-dark)]">
                    {wpm}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={togglePlayback}
                  disabled={!wordCount}
                  className="flex-1 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--accent-dark)] disabled:cursor-not-allowed disabled:bg-[var(--panel-border)] disabled:text-[var(--page-foreground-subtle)]"
                >
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={handleResetReader}
                  disabled={!wordCount}
                  className="rounded-full border border-[var(--panel-border)] px-4 py-2 text-sm text-[var(--accent-dark)] transition hover:bg-[var(--surface-highlight)] disabled:cursor-not-allowed disabled:text-[var(--page-foreground-subtle)]"
                >
                  Reset
                </button>
              </div>

              {wordCount > 0 && (
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--page-foreground-subtle)]">
                  {wordIndex + 1} / {formattedWordCount} words
                </p>
              )}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
