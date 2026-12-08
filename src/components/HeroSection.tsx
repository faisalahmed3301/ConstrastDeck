"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

interface HeroSectionProps {
  isDemo: boolean;
  isParsing: boolean;
  onFileSelected: (file: File) => void;
  onJumpToReader: () => void;
}

const HERO_SLIDES = [
  {
    headline: "for long study sessions",
    badge: "Computer Modern",
    detail: "serif & sans academic typography",
  },
  {
    headline: "for dense technical PDFs",
    badge: "pdfjs-dist",
    detail: "local client-side text extraction",
  },
  {
    headline: "for mathematical equations",
    badge: "MathJax 3",
    detail: "inline & display LaTeX rendering",
  },
  {
    headline: "for late-night reading",
    badge: "60%–100%",
    detail: "continuous contrast dimming",
  },
];

function buildHalftoneDots() {
  const dots: { x: number; y: number; o: number }[] = [];
  const cx = 400;
  const cy = 260;
  const step = 12;

  for (let y = 20; y <= 500; y += step) {
    for (let x = 140; x <= 660; x += step) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 132 && dist <= 246) {
        const mid = 190;
        const norm = 1 - Math.abs(dist - mid) / 58;
        const opacity = Math.max(0.06, Math.min(0.42, norm * 0.42));
        dots.push({ x, y, o: Number(opacity.toFixed(2)) });
      }
    }
  }
  return dots;
}

export default function HeroSection({
  isDemo,
  isParsing,
  onFileSelected,
  onJumpToReader,
}: HeroSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const halftoneDots = useMemo(() => buildHalftoneDots(), []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <section
      className={`hero-section${isDragging ? " dragging" : ""}`}
      aria-label="ContrastDeck Hero"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Drifting atmospheric gradient layers */}
      <div className="hero-atmosphere" aria-hidden="true" />

      {/* Rotating halftone dot ring & geometric arc */}
      <svg
        className="hero-halftone"
        viewBox="0 0 800 520"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g className="hero-halftone-ring">
          {halftoneDots.map((dot, idx) => (
            <rect
              key={idx}
              x={dot.x}
              y={dot.y}
              width="2.5"
              height="2.5"
              fill="currentColor"
              fillOpacity={dot.o}
            />
          ))}
        </g>
        <circle
          cx="730"
          cy="270"
          r="135"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
        <line
          x1="345"
          y1="0"
          x2="425"
          y2="520"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="1"
        />
      </svg>

      <div className="hero-inner">
        <h1 className="hero-headline">
          <span className="hero-headline-muted">Low-glare reading</span>
          <span key={slideIndex} className="hero-headline-bright hero-swap">
            {currentSlide.headline}
          </span>
        </h1>

        <div className="hero-sub">
          <p className="hero-sub-label">ContrastDeck powers</p>
          <div key={`sub-${slideIndex}`} className="hero-sub-badge-row hero-swap">
            <span className="hero-mini-icon" aria-hidden="true">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 3a9 9 0 0 0 0 18V3z" fill="currentColor" />
              </svg>
            </span>
            <span className="hero-sub-highlight">{currentSlide.badge}</span>
            <span className="hero-sub-detail">{currentSlide.detail}</span>
          </div>
        </div>

        <div className="hero-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onFileSelected(file);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            className="hero-cta-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isParsing}
          >
            {isParsing ? "Parsing PDF…" : "Upload PDF"}
          </button>
          <button
            type="button"
            className="hero-cta-secondary"
            onClick={onJumpToReader}
          >
            {isDemo ? "Open Reader ↓" : "View Document ↓"}
          </button>
        </div>
      </div>
    </section>
  );
}
