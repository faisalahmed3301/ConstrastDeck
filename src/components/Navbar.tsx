"use client";

import React, { useRef, useState } from "react";
import { FONT_OPTIONS, THEME_PRESETS } from "@/lib/theme";

interface NavbarProps {
  docTitle: string;
  isDemo: boolean;
  isDrawerOpen: boolean;
  onToggleDrawer: () => void;
  onLoadDemo: () => void;
  onFileSelected: (file: File) => void;
  onSelectPreset: (presetId: string) => void;
  onSelectFont: (fontId: string) => void;
  toggleButtonRef: React.RefObject<HTMLButtonElement | null>;
}

type NavMenuKey = "presets" | "typography" | "reader" | null;

export default function Navbar({
  docTitle,
  isDemo,
  isDrawerOpen,
  onToggleDrawer,
  onLoadDemo,
  onFileSelected,
  onSelectPreset,
  onSelectFont,
  toggleButtonRef,
}: NavbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeMenu, setActiveMenu] = useState<NavMenuKey>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
      e.target.value = "";
    }
  };

  const scrollTo = (id: string) => {
    setActiveMenu(null);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="navbar" aria-label="Primary Navigation">
      <div className="nav-left">
        <a
          className="nav-brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          CONTRASTDECK
        </a>
        {!isDemo && (
          <span className="nav-doc-badge" title={docTitle}>
            {docTitle}
          </span>
        )}
      </div>

      {/* Optimism-style frosted rectangular nav cluster with hover dropdown */}
      <div
        className="nav-center-wrap"
        onMouseLeave={() => setActiveMenu(null)}
      >
        <div className="nav-center-box">
          <div className="nav-center-row" role="menubar">
            <button
              type="button"
              className={`nav-pill-link${activeMenu === "presets" ? " active" : ""}`}
              onMouseEnter={() => setActiveMenu("presets")}
              onClick={() => scrollTo("features")}
            >
              Presets
            </button>
            <button
              type="button"
              className={`nav-pill-link${activeMenu === "typography" ? " active" : ""}`}
              onMouseEnter={() => setActiveMenu("typography")}
              onClick={() => scrollTo("controls-showcase")}
            >
              Typography
            </button>
            <button
              type="button"
              className={`nav-pill-link${activeMenu === "reader" ? " active" : ""}`}
              onMouseEnter={() => setActiveMenu("reader")}
              onClick={() => scrollTo("reader")}
            >
              Reader
            </button>
            <button
              type="button"
              className="nav-pill-link"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={onToggleDrawer}
            >
              Appearance
            </button>
          </div>

          {activeMenu && (
            <div className="nav-dropdown-panel" role="menu">
              {activeMenu === "presets" &&
                THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => {
                      onSelectPreset(preset.id);
                      setActiveMenu(null);
                    }}
                  >
                    <span
                      className="preset-swatch"
                      style={{ backgroundColor: preset.bg }}
                    />
                    <span>{preset.name}</span>
                  </button>
                ))}
              {activeMenu === "typography" &&
                FONT_OPTIONS.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => {
                      onSelectFont(font.id);
                      setActiveMenu(null);
                    }}
                  >
                    {font.label}
                  </button>
                ))}
              {activeMenu === "reader" && (
                <>
                  <button
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => {
                      setActiveMenu(null);
                      fileInputRef.current?.click();
                    }}
                  >
                    Upload PDF
                  </button>
                  <button
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => {
                      onLoadDemo();
                      scrollTo("reader");
                    }}
                  >
                    Demo Specimen
                  </button>
                  <button
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => scrollTo("features")}
                  >
                    Overview
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="nav-actions">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        {!isDemo && (
          <button
            type="button"
            className="nav-btn"
            onClick={onLoadDemo}
            title="Switch back to Demo Specimen"
          >
            <span>Demo</span>
          </button>
        )}

        <button
          ref={toggleButtonRef}
          type="button"
          className={`nav-btn${isDrawerOpen ? " active" : ""}`}
          onClick={onToggleDrawer}
          aria-expanded={isDrawerOpen}
          aria-controls="controls-drawer"
          aria-label="Contrast and Font Settings"
          title="Contrast, Colors & Font"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 0 0 18V3z" fill="currentColor" />
          </svg>
          <span className="nav-btn-label-hide-sm">Contrast</span>
        </button>

        <button
          type="button"
          className="nav-cta-pill"
          onClick={() => fileInputRef.current?.click()}
          title="Upload a PDF file"
        >
          Upload PDF
        </button>
      </div>
    </nav>
  );
}
