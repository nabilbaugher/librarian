"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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
import { BookOpen, ScrollText, Timer, Upload } from "lucide-react";
import { DocumentProvider, useDocument } from "@/providers/document-provider";

export type Theme = "light" | "dark";

type NavItem = {
  id: string;
  label: string;
  helper?: string;
  requiresDocument?: boolean;
  requiresParsed?: boolean;
  href: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  {
    id: "upload",
    label: "Upload",
    helper: "Add a new manuscript",
    href: "/upload",
    icon: Upload,
  },
  {
    id: "facsimile",
    label: "Facsimile",
    helper: "Original layout and typography",
    requiresDocument: true,
    href: "/facsimile",
    icon: BookOpen,
  },
  {
    id: "parsed",
    label: "Parsed",
    helper: "Clean transcription for focused study",
    requiresDocument: true,
    requiresParsed: true,
    href: "/parsed",
    icon: ScrollText,
  },
  {
    id: "pace",
    label: "Pace Trainer",
    helper: "Word-by-word rehearsal",
    requiresDocument: true,
    requiresParsed: true,
    href: "/pace",
    icon: Timer,
  },
];

function StudioShell({ children }: { children: React.ReactNode }): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedFile, documentData, isUploading, error, wordCount } =
    useDocument();

  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    if (typeof window === "undefined") return;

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
    if (typeof document === "undefined") return;

    document.body.classList.toggle("theme-dark", theme === "dark");
    document.documentElement.classList.toggle("dark", theme === "dark");

    if (typeof window !== "undefined") {
      window.localStorage.setItem("librarian-theme", theme);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const activeItem = useMemo(
    () => NAV_ITEMS.find((item) => item.href === pathname) ?? NAV_ITEMS[0],
    [pathname],
  );

  const isItemDisabled = (item: NavItem) => {
    if (item.requiresDocument && !selectedFile) return true;
    if (item.requiresParsed && !documentData) return true;
    return false;
  };

  const handleNavigate = (item: NavItem) => {
    if (isItemDisabled(item)) return;
    router.push(item.href);
  };

  const formattedWordCount = useMemo(() => {
    if (!wordCount) return "";
    return new Intl.NumberFormat().format(wordCount);
  }, [wordCount]);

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
              <SidebarGroupLabel className="uppercase tracking-[0.22em] text-[0.72rem] text-[var(--page-foreground-subtle)]">
                Workspace
              </SidebarGroupLabel>
              <SidebarGroupContent className="space-y-4">
                <SidebarMenu className="gap-4">
                  {NAV_ITEMS.map((item) => {
                    const isActive = item.href === pathname;
                    const disabled = isItemDisabled(item);
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          type="button"
                          onClick={() => handleNavigate(item)}
                          isActive={isActive}
                          disabled={disabled}
                          className={cn(
                            "gap-4 rounded-xl px-5 py-4",
                            isActive
                              ? "border-l-2 border-[var(--accent)] bg-[var(--accent)]/18 text-[var(--accent-dark)] font-semibold"
                              : "text-[var(--accent-dark)] hover:bg-[var(--surface-highlight)]/50",
                            disabled && "pointer-events-none opacity-40",
                          )}
                        >
                          <Icon className="size-5" />
                          <span className="flex-1 text-sm uppercase tracking-[0.18em]">
                            {item.label}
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
              {error && (
                <p className="mt-2 text-[var(--accent-dark)]">
                  {error}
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
                  {activeItem?.label ?? ""}
                </p>
                <p className="text-sm text-[var(--page-foreground-muted)]">
                  {activeItem?.helper ?? ""}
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
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <DocumentProvider>
      <StudioShell>{children}</StudioShell>
    </DocumentProvider>
  );
}
