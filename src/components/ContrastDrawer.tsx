"use client";

import React, { useEffect, useRef } from "react";
import {
  ContrastPreferences,
  FONT_OPTIONS,
  THEME_PRESETS,
  computeThemeTokens,
} from "@/lib/theme";

interface ContrastDrawerProps {
  isOpen: boolean;
  prefs: ContrastPreferences;
  onClose: () => void;
  onSelectPreset: (presetId: string) => void;
  onChangeBgColor: (hex: string) => void;
  onChangeFgColor: (hex: string) => void;
  onChangeContrast: (contrast: number) => void;
  onChangeFont: (fontId: string) => void;
  toggleButtonRef: React.RefObject<HTMLButtonElement | null>;
}

export default function ContrastDrawer({
  isOpen,
  prefs,
  onClose,
  onSelectPreset,
  onChangeBgColor,
  onChangeFgColor,
  onChangeContrast,
  onChangeFont,
  toggleButtonRef,
}: ContrastDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        drawerRef.current &&
        !drawerRef.current.contains(target) &&
        !(toggleButtonRef.current && toggleButtonRef.current.contains(target))
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, toggleButtonRef]);

  if (!isOpen) {
    return null;
  }

  const computed = computeThemeTokens(prefs);

  return (
    <aside
      id="controls-drawer"
      ref={drawerRef}
      className="controls-drawer"
      aria-label="Contrast, Background and Font Settings"
    >
      <div className="control-group">
        <span className="control-label">Ready-Made Backgrounds</span>
        <div className="preset-grid">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-btn${prefs.presetId === preset.id ? " active" : ""}`}
              onClick={() => onSelectPreset(preset.id)}
            >
              <span
                className="preset-swatch"
                style={{ backgroundColor: preset.bg }}
                aria-hidden="true"
              />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="control-group">
        <label className="control-label" htmlFor="bgColorPicker">
          <span>Background Color</span>
        </label>
        <div className="color-row">
          <input
            type="color"
            id="bgColorPicker"
            value={prefs.bgColor}
            onChange={(e) => onChangeBgColor(e.target.value)}
          />
          <span className="hex-readout">{prefs.bgColor}</span>
        </div>
      </div>

      <div className="control-group">
        <label className="control-label" htmlFor="fgColorPicker">
          <span>Font Color</span>
        </label>
        <div className="color-row">
          <input
            type="color"
            id="fgColorPicker"
            value={prefs.fgColor}
            onChange={(e) => onChangeFgColor(e.target.value)}
          />
          <span className="hex-readout">{computed.textMain}</span>
        </div>
      </div>

      <div className="control-group">
        <label className="control-label" htmlFor="contrastSlider">
          <span>Text Contrast / Dimming</span>
          <span>{prefs.contrast}%</span>
        </label>
        <input
          type="range"
          id="contrastSlider"
          min={60}
          max={100}
          step={1}
          value={prefs.contrast}
          onChange={(e) => onChangeContrast(Number(e.target.value))}
        />
      </div>

      <div className="control-group">
        <label className="control-label" htmlFor="fontSelect">
          <span>Font Type</span>
        </label>
        <select
          id="fontSelect"
          value={prefs.fontId}
          onChange={(e) => onChangeFont(e.target.value)}
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font.id} value={font.id}>
              {font.label}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
}
