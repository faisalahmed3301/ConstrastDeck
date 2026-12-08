"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import ContrastDrawer from "@/components/ContrastDrawer";
import FeatureStrip from "@/components/FeatureStrip";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import PdfUploader from "@/components/PdfUploader";
import ReaderContent from "@/components/ReaderContent";
import { DEMO_DOCUMENT } from "@/data/demoDocument";
import {
  ExtractedPdfDocument,
  extractPdfDocument,
} from "@/lib/pdfExtractor";
import {
  ContrastPreferences,
  DEFAULT_PREFERENCES,
  STORAGE_KEY,
  THEME_PRESETS,
  applyThemeToDocument,
  loadPreferences,
  savePreferences,
} from "@/lib/theme";

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedPrefs: ContrastPreferences = DEFAULT_PREFERENCES;

function subscribePrefs(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getPrefsSnapshot(): ContrastPreferences {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPrefs = loadPreferences();
  }
  return cachedPrefs;
}

function getServerPrefsSnapshot(): ContrastPreferences {
  return DEFAULT_PREFERENCES;
}

function updateStoredPrefs(
  updater: (prev: ContrastPreferences) => ContrastPreferences
) {
  const next = updater(getPrefsSnapshot());
  savePreferences(next);
  cachedRaw = window.localStorage.getItem(STORAGE_KEY);
  cachedPrefs = next;
  listeners.forEach((l) => l());
}

export default function HomePage() {
  const prefs = useSyncExternalStore(
    subscribePrefs,
    getPrefsSnapshot,
    getServerPrefsSnapshot
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [pdfDoc, setPdfDoc] = useState<ExtractedPdfDocument | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [fitWidth, setFitWidth] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const readerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    applyThemeToDocument(prefs);
  }, [prefs]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  const handleSelectPreset = useCallback((presetId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    updateStoredPrefs((prev) => ({
      ...prev,
      presetId: preset.id,
      bgColor: preset.bg,
      fgColor: preset.fg,
    }));
  }, []);

  const handleChangeBgColor = useCallback((bgColor: string) => {
    updateStoredPrefs((prev) => ({
      ...prev,
      presetId: null,
      bgColor,
    }));
  }, []);

  const handleChangeFgColor = useCallback((fgColor: string) => {
    updateStoredPrefs((prev) => ({
      ...prev,
      presetId: null,
      fgColor,
    }));
  }, []);

  const handleChangeContrast = useCallback((contrast: number) => {
    updateStoredPrefs((prev) => ({
      ...prev,
      contrast,
    }));
  }, []);

  const handleChangeFont = useCallback((fontId: string) => {
    updateStoredPrefs((prev) => ({
      ...prev,
      fontId,
    }));
  }, []);

  const handleFileSelected = useCallback(async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setPdfError("Please select a valid .pdf file.");
      return;
    }

    setPdfError(null);
    setIsParsing(true);
    setParseProgress(null);

    document
      .getElementById("reader")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

    try {
      const extracted = await extractPdfDocument(file, (current, total) => {
        setParseProgress({ current, total });
      });
      setPdfDoc(extracted);
      window.requestAnimationFrame(() => {
        document
          .getElementById("reader")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while parsing the PDF.";
      setPdfError(message);
    } finally {
      setIsParsing(false);
    }
  }, []);

  const handleLoadDemo = useCallback(() => {
    setPdfDoc(null);
    setPdfError(null);
    setParseProgress(null);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && readerRef.current) {
        await readerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen API errors if blocked by browser
    }
  }, []);

  const activeTitle = pdfDoc ? pdfDoc.fileName : DEMO_DOCUMENT.title;

  return (
    <>
      <Navbar
        docTitle={activeTitle}
        isDemo={!pdfDoc}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        onLoadDemo={handleLoadDemo}
        onFileSelected={handleFileSelected}
        onSelectPreset={handleSelectPreset}
        onSelectFont={handleChangeFont}
        toggleButtonRef={toggleButtonRef}
      />

      <ContrastDrawer
        isOpen={isDrawerOpen}
        prefs={prefs}
        onClose={() => setIsDrawerOpen(false)}
        onSelectPreset={handleSelectPreset}
        onChangeBgColor={handleChangeBgColor}
        onChangeFgColor={handleChangeFgColor}
        onChangeContrast={handleChangeContrast}
        onChangeFont={handleChangeFont}
        toggleButtonRef={toggleButtonRef}
      />

      <HeroSection
        isDemo={!pdfDoc}
        isParsing={isParsing}
        onFileSelected={handleFileSelected}
        onJumpToReader={() => {
          document
            .getElementById("reader")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <FeatureStrip
        prefs={prefs}
        onSelectPreset={handleSelectPreset}
        onChangeContrast={handleChangeContrast}
        onSelectFont={handleChangeFont}
      />

      <div
        id="reader"
        ref={readerRef}
        className={`reader-container${fitWidth ? " fit-width" : ""}`}
      >
        <div className="reader-toolbar" aria-label="Reading View Controls">
          <span className="reader-toolbar-label">
            {pdfDoc
              ? `${pdfDoc.fileName} · ${pdfDoc.pageCount} ${pdfDoc.pageCount === 1 ? "page" : "pages"}`
              : "Demo Specimen"}
          </span>
          <div className="reader-toolbar-actions">
            <button
              type="button"
              className={`reader-tool-btn${fitWidth ? " active" : ""}`}
              onClick={() => setFitWidth((prev) => !prev)}
              aria-pressed={fitWidth}
              title="Toggle fit page to browser width"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
              <span>{fitWidth ? "Column Width" : "Fit Page"}</span>
            </button>

            <button
              type="button"
              className={`reader-tool-btn${isFullscreen ? " active" : ""}`}
              onClick={handleToggleFullscreen}
              aria-pressed={isFullscreen}
              title="Toggle fullscreen reading mode"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                {isFullscreen ? (
                  <>
                    <polyline points="4 14 10 14 10 20" />
                    <polyline points="20 10 14 10 14 4" />
                    <line x1="14" y1="10" x2="21" y2="3" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </>
                ) : (
                  <>
                    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                    <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                  </>
                )}
              </svg>
              <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
            </button>
          </div>
        </div>

        <PdfUploader
          isParsing={isParsing}
          progress={parseProgress}
          errorMessage={pdfError}
          isScannedFallback={Boolean(pdfDoc?.isScannedFallback)}
        />

        <ReaderContent demoDoc={DEMO_DOCUMENT} pdfDoc={pdfDoc} />
      </div>

      <footer className="site-footer">
        <div className="footer-inner">
          <span className="footer-brand">CONTRASTDECK</span>
          <div className="footer-links">
            {pdfDoc && (
              <button
                type="button"
                className="footer-link-btn"
                onClick={handleLoadDemo}
              >
                Load Demo
              </button>
            )}
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => setIsDrawerOpen(true)}
            >
              Contrast &amp; Font
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Top ↑
            </button>
          </div>
        </div>
        <div className="footer-watermark" aria-hidden="true">
          CONTRASTDECK
        </div>
      </footer>
    </>
  );
}
