"use client";

import React from "react";

interface PdfUploaderProps {
  isParsing: boolean;
  progress: { current: number; total: number } | null;
  errorMessage: string | null;
  isScannedFallback: boolean;
}

export default function PdfUploader({
  isParsing,
  progress,
  errorMessage,
  isScannedFallback,
}: PdfUploaderProps) {
  if (!isParsing && !errorMessage && !isScannedFallback) {
    return null;
  }

  const progressPct =
    progress && progress.total > 0
      ? Math.round((progress.current / progress.total) * 100)
      : 0;

  return (
    <div className="pdf-status-wrap">
      {isParsing && (
        <div className="status-box" role="status" aria-live="polite">
          <div className="status-title">Parsing PDF locally…</div>
          <div className="status-message">
            {progress
              ? `Page ${progress.current} of ${progress.total} (${progressPct}%)`
              : "Initializing PDF worker…"}
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="status-box warning" role="alert">
          <div className="status-title">Unable to read PDF</div>
          <div className="status-message">{errorMessage}</div>
        </div>
      )}

      {isScannedFallback && !isParsing && !errorMessage && (
        <div className="status-box warning" role="status">
          <div className="status-title">No selectable text layer found</div>
          <div className="status-message">
            This PDF appears to be image-only. Run OCR first to extract text.
          </div>
        </div>
      )}
    </div>
  );
}
