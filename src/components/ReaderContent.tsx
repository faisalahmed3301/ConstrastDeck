"use client";

import React, { useEffect, useRef } from "react";
import { DemoDocument } from "@/data/demoDocument";
import { ExtractedPdfDocument } from "@/lib/pdfExtractor";

declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
      startup?: {
        promise?: Promise<void>;
      };
    };
  }
}

interface ReaderContentProps {
  demoDoc: DemoDocument;
  pdfDoc: ExtractedPdfDocument | null;
}

export default function ReaderContent({ demoDoc, pdfDoc }: ReaderContentProps) {
  const mainRef = useRef<HTMLElement | null>(null);
  const docKey = pdfDoc ? `pdf:${pdfDoc.fileName}:${pdfDoc.pageCount}` : "demo";

  useEffect(() => {
    let cancelled = false;

    const runTypeset = async () => {
      const el = mainRef.current;
      if (!el || cancelled) return;

      if (window.MathJax?.startup?.promise) {
        try {
          await window.MathJax.startup.promise;
        } catch {
          // Ignore startup errors
        }
      }

      if (!cancelled && window.MathJax?.typesetPromise) {
        window.MathJax.typesetPromise([el]).catch(() => {
          // Ignore transient MathJax typeset errors
        });
        return true;
      }
      return false;
    };

    let attempts = 0;
    let timerId: number | undefined;

    const tryTypeset = async () => {
      const ok = await runTypeset();
      if (!ok && !cancelled && attempts < 30) {
        attempts += 1;
        timerId = window.setTimeout(tryTypeset, 150);
      }
    };

    void tryTypeset();

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [docKey]);

  if (pdfDoc) {
    return (
      <main id="top" key={docKey} ref={mainRef}>
        <header className="doc-header">
          <h1>{pdfDoc.fileName}</h1>
          <div className="doc-meta">
            Extracted PDF · {pdfDoc.pageCount}{" "}
            {pdfDoc.pageCount === 1 ? "page" : "pages"} · Client-side text
            reader
          </div>
        </header>

        {!pdfDoc.isScannedFallback &&
          pdfDoc.pages.map((page) => (
            <section
              key={page.pageNumber}
              className="pdf-page-block"
              aria-label={`Page ${page.pageNumber}`}
            >
              <div className="pdf-page-label">
                <span>Page {page.pageNumber}</span>
                <span>{pdfDoc.pageCount} total</span>
              </div>

              {page.blocks.length === 0 ? (
                <p className="pdf-paragraph" style={{ color: "var(--text-muted)" }}>
                  (No text extracted on this page.)
                </p>
              ) : (
                page.blocks.map((block, idx) => {
                  if (block.type === "heading") {
                    return (
                      <h2 key={idx} className="pdf-heading">
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === "list") {
                    return (
                      <ul key={idx}>
                        {block.items.map((item, itemIdx) => (
                          <li key={itemIdx}>{item}</li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p key={idx} className="pdf-paragraph">
                      {block.text}
                    </p>
                  );
                })
              )}
            </section>
          ))}
      </main>
    );
  }

  return (
    <main id="top" key={docKey} ref={mainRef}>
      <header className="doc-header">
        <h1>{demoDoc.title}</h1>
        <div className="doc-meta">{demoDoc.meta}</div>
      </header>

      {demoDoc.sections.map((section) => (
        <section key={section.id} id={section.id} className="doc-section">
          <div className="section-sub">{section.subtitle}</div>
          <h2 className="section-title">{section.title}</h2>

          {section.cards.map((card) => (
            <article key={card.id} className="doc-card">
              <h3 className="card-title">{card.title}</h3>

              {card.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

              {card.bullets && card.bullets.length > 0 && (
                <ul>
                  {card.bullets.map((bullet, idx) => (
                    <li key={idx}>
                      {bullet.lead && <strong>{bullet.lead} </strong>}
                      {bullet.text}
                    </li>
                  ))}
                </ul>
              )}

              {card.formula && (
                <div className="formula-box">{card.formula}</div>
              )}

              {card.table && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {card.table.headers.map((header, idx) => (
                          <th key={idx}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {card.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          ))}
        </section>
      ))}
    </main>
  );
}
