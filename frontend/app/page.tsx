"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { LucideIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  ScrollText,
  Timer,
  Upload,
} from "lucide-react";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

type ExtractedDocument = {
  markdown: string;
  plain_text: string;
  words: string[];
};

type Theme = "light" | "dark";

type Panel = "upload" | "pdf" | "markdown" | "speed";

const PANELS: {
  id: Panel;
  label: string;
  helper?: string;
  requiresDocument?: boolean;
  requiresParsed?: boolean;
  icon: LucideIcon;
}[] = [
  {
    id: "upload",
    label: "Upload",
    helper: "Add a new manuscript",
    icon: Upload,
  },
  {
    id: "pdf",
    label: "Facsimile",
    helper: "Original layout and typography",
    requiresDocument: true,
    icon: BookOpen,
  },
  {
    id: "markdown",
    label: "Parsed",
    helper: "Clean transcription for focused study",
    requiresDocument: true,
    requiresParsed: true,
    icon: ScrollText,
  },
  {
    id: "speed",
    label: "Pace Trainer",
    helper: "Word-by-word rehearsal",
    requiresDocument: true,
    requiresParsed: true,
    icon: Timer,
  },
];

export default function Home(): JSX.Element {
  const [theme, setTheme] = useState<Theme>("light");
  const [activePanel, setActivePanel] = useState<Panel>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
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
    document.documentElement.classList.toggle("dark", theme === "dark");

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
    setActivePanel("pdf");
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

  const activePanelMeta = useMemo(
    () => PANELS.find(({ id }) => id === activePanel),
    [activePanel],
  );

  const isPanelDisabled = (panel: Panel): boolean => {
    if (panel === "upload") {
      return false;
    }
    const panelConfig = PANELS.find(({ id }) => id === panel);
    if (!panelConfig) return false;
    if (panelConfig.requiresDocument && !selectedFile) {
      return true;
    }
    if (panelConfig.requiresParsed && !documentData) {
      return true;
    }
    return false;
  };

  const handleSelectPanel = (panel: Panel) => {
    if (isPanelDisabled(panel)) {
      return;
    }
    setActivePanel(panel);
  };

  const renderPanel = (): JSX.Element => {
    switch (activePanel) {
      case "upload":
        return (
          <div className="flex h-full flex-col gap-16 px-12 py-14">
            <section className="max-w-3xl space-y-6">
              <header className="space-y-3">
                <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                  Upload Manuscript
                </h2>
                <p className="text-lg leading-relaxed text-[var(--page-foreground-muted)]">
                  Select a PDF to populate the studio. Everything stays local to
                  this browser window so you can experiment freely.
                </p>
              </header>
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
                  Uploaded files remain in-memory; closing or refreshing the tab
                  clears everything.
                </p>
              </div>
            </section>
          </div>
        );
      case "pdf":
        return (
          <div className="flex h-full flex-col">
            <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--panel-border)] px-12 py-10">
              <div className="space-y-3">
                <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                  Facsimile Reader
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-[var(--page-foreground-muted)]">
                  View the original layout to pick up marginalia, figure
                  placement, and typographic cues that rarely survive plain
                  text.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleSelectPanel("upload")}
                className="border border-[var(--panel-border)] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)]"
              >
                Replace PDF
              </Button>
            </header>
            <div className="flex-1 overflow-hidden px-12 pb-12">
              <div className="h-full overflow-hidden rounded-2xl border border-[var(--panel-border)]/70 bg-[var(--surface-raised)]/90 shadow-inner">
                {!objectUrl && (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-[var(--page-foreground-muted)]">
                    <span className="text-xs uppercase tracking-[0.25em] text-[var(--accent-dark)]">
                      No Manuscript Yet
                    </span>
                    <p>Upload a PDF to unlock the facsimile reader.</p>
                  </div>
                )}
                {objectUrl && (
                  <iframe
                    title="PDF preview"
                    src={objectUrl}
                    className="h-full w-full"
                  />
                )}
              </div>
            </div>
          </div>
        );
      case "markdown":
        return (
          <div className="flex h-full flex-col">
            <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--panel-border)] px-12 py-10">
              <div className="space-y-3">
                <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                  Parsed Manuscript
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-[var(--page-foreground-muted)]">
                  A calm, readable transcription for highlighting, summarising,
                  or pairing with your own notes.
                </p>
              </div>
              <span className="rounded-full border border-[var(--panel-border)] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
                {isUploading ? "Parsing…" : selectedFile?.name ?? "No PDF"}
              </span>
            </header>
            <div className="flex-1 overflow-hidden px-12 pb-12">
              <div className="h-full overflow-hidden rounded-2xl border border-[var(--panel-border)]/70 bg-[var(--surface-emphasis)]/90">
                {!documentData && (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-10 text-center text-sm text-[var(--page-foreground-muted)]">
                    <span className="text-xs uppercase tracking-[0.25em] text-[var(--accent-dark)]">
                      Awaiting Transcription
                    </span>
                    <p>
                      Once the PDF is parsed, the cleaned markdown will appear
                      here.
                    </p>
                  </div>
                )}
                {documentData && (
                  <div className="markdown-content h-full overflow-y-auto px-10 py-10 font-sans text-[0.98rem] leading-7 text-[var(--page-foreground)]">
                    <ReactMarkdown>{documentData.markdown || "No text extracted."}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case "speed":
        return (
          <div className="flex h-full flex-col">
            <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--panel-border)] px-12 py-10">
              <div className="space-y-3">
                <h2 className="text-sm uppercase tracking-[0.28em] text-[var(--accent-dark)]">
                  Pace Trainer
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-[var(--page-foreground-muted)]">
                  Sweep through the manuscript word by word. Adjust the tempo to
                  rehearse key paragraphs or test retention.
                </p>
              </div>
              <span className="rounded-full border border-[var(--panel-border)] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
                {formattedWordCount
                  ? `${formattedWordCount} words`
                  : selectedFile
                    ? "Preparing tokens…"
                    : "No manuscript"}
              </span>
            </header>
            <div className="flex-1 px-12 pb-12">
              <div className="grid h-full grid-rows-[auto_auto_1fr_auto] gap-10">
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
                    onClick={handleResetReader}
                    disabled={!wordCount}
                    className="border-[var(--panel-border)] px-6 py-5 text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)] disabled:cursor-not-allowed disabled:text-[var(--page-foreground-subtle)]"
                  >
                    Reset
                  </Button>
                </div>
                <div className="flex items-center justify-center rounded-3xl border border-[var(--panel-border)]/70 bg-[var(--surface-emphasis)]/95 px-8 py-12 text-5xl font-semibold tracking-wide text-[var(--accent-dark)]">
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
          </div>
        );
      default:
        return <div />;
    }
  };

  return (
    <SidebarProvider defaultOpen>
      <div className="flex min-h-screen w-full bg-transparent">
        <Sidebar collapsible="none">
          <SidebarHeader className="gap-5 px-3 py-6">
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent-dark)]">
                Librarian
              </p>
              <h1 className="text-xl font-semibold tracking-tight text-[var(--accent-dark)]">
                Reading Studio
              </h1>
              <p className="text-sm leading-relaxed text-[var(--page-foreground-muted)]">
                Move through each lens of the paper—original, parsed, and paced.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="w-full text-xs uppercase tracking-[0.2em] text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)]"
            >
              {theme === "light" ? "Night Mode" : "Day Mode"}
            </Button>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="uppercase tracking-[0.2em]">
                Workspace
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {PANELS.map(({ id, label, helper, icon: Icon }) => {
                    const isActive = activePanel === id;
                    const disabled = isPanelDisabled(id);
                    return (
                      <SidebarMenuItem key={id}>
                        <SidebarMenuButton
                          onClick={() => handleSelectPanel(id)}
                          isActive={isActive}
                          disabled={disabled}
                          className={cn(
                            "px-3 py-3",
                            isActive
                              ? "bg-[var(--accent)] text-white shadow-[0_18px_32px_rgba(0,0,0,0.12)]"
                              : "text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)]",
                            disabled && "pointer-events-none opacity-40",
                          )}
                        >
                          <Icon className="size-4" />
                          <span className="flex flex-1 flex-col">
                            <span className="text-[0.72rem] uppercase tracking-[0.22em]">
                              {label}
                            </span>
                            {helper && (
                              <span className="text-[0.7rem] text-[var(--page-foreground-subtle)]">
                                {helper}
                              </span>
                            )}
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="px-3 pb-6">
            <div className="rounded-xl border border-[var(--panel-border)]/60 px-3 py-4 text-xs leading-relaxed text-[var(--page-foreground-subtle)]">
              <p className="text-[var(--accent-dark)]">Status</p>
              <p className="mt-1 normal-case text-[var(--page-foreground-muted)]">
                {selectedFile ? selectedFile.name : "No manuscript uploaded"}
              </p>
              {isUploading && (
                <p className="mt-2 normal-case text-[var(--page-foreground-muted)]">
                  Parsing manuscript…
                </p>
              )}
              {documentData && (
                <p className="mt-2 normal-case text-[var(--page-foreground-muted)]">
                  {formattedWordCount} words extracted
                </p>
              )}
            </div>
          </SidebarFooter>
          <SidebarRail className="hidden" />
        </Sidebar>
        <SidebarInset className="flex min-h-screen flex-1 flex-col">
          <header className="flex h-20 items-center justify-between border-b border-[var(--panel-border)] bg-[var(--panel-background)]/70 px-6 pr-8 backdrop-blur">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent-dark)]">
                  {activePanelMeta?.label ?? ""}
                </p>
                <p className="text-sm text-[var(--page-foreground-muted)]">
                  {activePanelMeta?.helper ?? ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[var(--page-foreground-subtle)]">
              <span>{selectedFile ? "Active Manuscript" : "Upload to begin"}</span>
              {selectedFile && (
                <span className="text-[var(--accent-dark)]">
                  {selectedFile.name}
                </span>
              )}
            </div>
          </header>
          <div className="flex-1 overflow-y-auto bg-[var(--panel-background)]/40">
            {renderPanel()}
          </div>
        </SidebarInset>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />
    </SidebarProvider>
  );
}
