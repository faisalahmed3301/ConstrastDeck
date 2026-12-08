"use client";

import React from "react";
import { ContrastPreferences, FONT_OPTIONS, THEME_PRESETS } from "@/lib/theme";

interface FeatureStripProps {
  prefs: ContrastPreferences;
  onSelectPreset: (presetId: string) => void;
  onChangeContrast: (contrast: number) => void;
  onSelectFont: (fontId: string) => void;
}

const SHOWCASE_ROWS = [
  {
    id: "row-presets",
    badgeTitle: "Dark Slate · #121620",
    badgeSub: "6 calibrated low-glare reading surfaces",
    tone: "slate",
    heading: "Eliminate screen glare from page one",
    bullets: [
      {
        lead: "Curated palettes",
        text: "Dark Slate, Warm Cream, Soft Sepia, Charcoal, Plain Light, Forest.",
      },
      {
        lead: "Surface hierarchy",
        text: "Subtle card and border steps replace harsh pure-black or pure-white.",
      },
      {
        lead: "Instant persistence",
        text: "Preferences save automatically in localStorage across sessions.",
      },
    ],
  },
  {
    id: "row-contrast",
    badgeTitle: "Ink Dimming · 60%–100%",
    badgeSub: "Linear foreground-to-background blending",
    tone: "forest",
    heading: "Calibrate text contrast to your room",
    bullets: [
      {
        lead: "Continuous slider",
        text: "Soften text sharpness smoothly without losing legibility.",
      },
      {
        lead: "Custom hex pickers",
        text: "Pair any background and ink color with automatic surface shading.",
      },
      {
        lead: "MathJax synchronized",
        text: "Inline and display equations inherit your exact ink contrast.",
      },
    ],
  },
  {
    id: "row-pdf",
    badgeTitle: "pdfjs-dist · Local",
    badgeSub: "Zero-upload client-side text extraction",
    tone: "azure",
    heading: "Read any PDF in your exact typography",
    bullets: [
      {
        lead: "Browser-only parsing",
        text: "Documents stay on your device with live page progress.",
      },
      {
        lead: "Structured blocks",
        text: "Lines group into headings, lists, and clean reading columns.",
      },
      {
        lead: "Scanned fallback",
        text: "Detects image-only PDFs and prompts clearly when OCR is needed.",
      },
    ],
  },
];

export default function FeatureStrip({
  prefs,
  onSelectPreset,
  onChangeContrast,
  onSelectFont,
}: FeatureStripProps) {
  return (
    <div id="features" className="showcase-wrapper">
      {/* Vertical architectural centerline */}
      <div className="center-hairline" aria-hidden="true">
        <span className="center-hairline-node" />
      </div>

      {/* Alternating 2-column Optimism-style showcase rows */}
      <section className="showcase-rows" aria-label="Core Capabilities">
        {SHOWCASE_ROWS.map((row) => (
          <div key={row.id} className="showcase-row">
            <div className={`showcase-visual tone-${row.tone}`}>
              <div className="visual-grid-lines" aria-hidden="true" />
              <span className="corner-dot tl" aria-hidden="true" />
              <span className="corner-dot tr" aria-hidden="true" />
              <span className="corner-dot bl" aria-hidden="true" />
              <span className="corner-dot br" aria-hidden="true" />

              <div className="visual-floating-card">
                <span className="visual-card-icon" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3a9 9 0 0 0 0 18V3z" fill="currentColor" />
                  </svg>
                </span>
                <div>
                  <div className="visual-card-title">{row.badgeTitle}</div>
                  <div className="visual-card-sub">{row.badgeSub}</div>
                </div>
              </div>
            </div>

            <div className="showcase-copy">
              <h2 className="showcase-heading">{row.heading}</h2>
              <ul className="showcase-bullets">
                {row.bullets.map((b) => (
                  <li key={b.lead}>
                    <span className="bullet-dot" aria-hidden="true" />
                    <div>
                      <strong>{b.lead}</strong>
                      <span>{b.text}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      {/* Dark "Control for Readers" 3-card interactive strip */}
      <section
        id="controls-showcase"
        className="control-showcase"
        aria-label="Interactive Controls"
      >
        <div className="control-showcase-header">
          <h2>Control for Readers</h2>
          <p>Switch presets, dim ink contrast, or swap typefaces live.</p>
        </div>

        <div className="control-cards-grid">
          <div className="control-card">
            <div className="control-card-preview">
              <div className="mini-preset-pills">
                {THEME_PRESETS.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`mini-pill-btn${prefs.presetId === p.id ? " active" : ""}`}
                    onClick={() => onSelectPreset(p.id)}
                  >
                    <span
                      className="preset-swatch"
                      style={{ backgroundColor: p.bg }}
                    />
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <h3>Background presets</h3>
            <p>Six low-glare surfaces tuned for day and night.</p>
          </div>

          <div className="control-card">
            <div className="control-card-preview">
              <div className="mini-contrast-bar">
                {[65, 75, 85, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`mini-pill-btn${prefs.contrast === val ? " active" : ""}`}
                    onClick={() => onChangeContrast(val)}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>
            <h3>Contrast dimming</h3>
            <p>Instant 60%–100% foreground ink interpolation.</p>
          </div>

          <div className="control-card">
            <div className="control-card-preview">
              <div className="mini-font-pills">
                {FONT_OPTIONS.slice(0, 3).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`mini-pill-btn${prefs.fontId === f.id ? " active" : ""}`}
                    onClick={() => onSelectFont(f.id)}
                  >
                    {f.label.replace(" (Georgia)", "")}
                  </button>
                ))}
              </div>
            </div>
            <h3>Academic typography</h3>
            <p>Computer Modern Serif, Sans, Georgia, and Mono.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
