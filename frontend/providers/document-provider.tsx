"use client";

import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

export type ExtractedDocument = {
  markdown: string;
  plain_text: string;
  words: string[];
};

export type DocumentContextValue = {
  selectedFile: File | null;
  objectUrl: string | null;
  documentData: ExtractedDocument | null;
  isUploading: boolean;
  error: string | null;
  wordIndex: number;
  isPlaying: boolean;
  wpm: number;
  wordCount: number;
  pauseAtPeriods: boolean;
  pauseDurationMs: number;
  selectFile: (file: File) => void;
  setError: (value: string | null) => void;
  togglePlayback: () => void;
  resetReader: () => void;
  setWpm: (wpm: number) => void;
  togglePauseAtPeriods: () => void;
  setPauseDurationMs: (value: number) => void;
};

const DocumentContext = React.createContext<DocumentContextValue | null>(null);

export function useDocument(): DocumentContextValue {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error("useDocument must be used within a DocumentProvider");
  }
  return context;
}

export function DocumentProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [documentData, setDocumentData] = useState<ExtractedDocument | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(220);
  const [pauseAtPeriods, setPauseAtPeriods] = useState(false);
  const [pauseDurationMs, setPauseDurationMs] = useState(300);

  const wordCount = documentData?.words.length ?? 0;

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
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
    const words = documentData?.words ?? [];
    const currentWord = words[wordIndex] ?? "";
    const isSentenceBoundary = pauseAtPeriods
      ? /[.!?][)\]"']*$/.test(currentWord)
      : false;
    const extraDelay = isSentenceBoundary ? Math.max(0, pauseDurationMs) : 0;
    const delay = msPerWord + extraDelay;

    const timer = window.setTimeout(() => {
      setWordIndex((prev) => {
        if (prev >= wordCount - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    documentData?.words,
    isPlaying,
    pauseAtPeriods,
    pauseDurationMs,
    wordCount,
    wordIndex,
    wpm,
  ]);

  const fetchExtractedDocument = useCallback(async (file: File) => {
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
  }, []);

  const selectFile = useCallback(
    (file: File) => {
      setSelectedFile(file);

      setDocumentData(null);
      setError(null);
      setIsPlaying(false);
      setWordIndex(0);

      setObjectUrl((current) => {
        if (current) {
          URL.revokeObjectURL(current);
        }
        return URL.createObjectURL(file);
      });

      void fetchExtractedDocument(file);
    },
    [fetchExtractedDocument],
  );

  const togglePlayback = useCallback(() => {
    if (!wordCount) return;
    setIsPlaying((prev) => !prev);
  }, [wordCount]);

  const resetReader = useCallback(() => {
    setWordIndex(0);
    setIsPlaying(false);
  }, []);

  const togglePauseAtPeriods = useCallback(() => {
    setPauseAtPeriods((prev) => !prev);
  }, []);

  const value = useMemo<DocumentContextValue>(
    () => ({
      selectedFile,
      objectUrl,
      documentData,
      isUploading,
      error,
      wordIndex,
      isPlaying,
      wpm,
      wordCount,
      pauseAtPeriods,
      pauseDurationMs,
      selectFile,
      setError,
      togglePlayback,
      resetReader,
      setWpm,
      togglePauseAtPeriods,
      setPauseDurationMs,
    }),
    [
      selectedFile,
      objectUrl,
      documentData,
      isUploading,
      error,
      wordIndex,
      isPlaying,
      wpm,
      wordCount,
      selectFile,
      togglePlayback,
      resetReader,
      pauseAtPeriods,
      pauseDurationMs,
      togglePauseAtPeriods,
      setPauseDurationMs,
    ],
  );

  return (
    <DocumentContext.Provider value={value}>{children}</DocumentContext.Provider>
  );
}
