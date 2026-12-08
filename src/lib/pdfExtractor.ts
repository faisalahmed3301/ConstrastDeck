export type PdfBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

export interface ExtractedPdfPage {
  pageNumber: number;
  blocks: PdfBlock[];
}

export interface ExtractedPdfDocument {
  fileName: string;
  pageCount: number;
  pages: ExtractedPdfPage[];
  isScannedFallback: boolean;
}

interface RawTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasEOL?: boolean;
}

interface TextLine {
  y: number;
  height: number;
  text: string;
}

function groupItemsIntoLines(items: RawTextItem[]): TextLine[] {
  if (items.length === 0) return [];

  // Sort top-to-bottom (descending PDF y), then left-to-right (ascending x)
  const sorted = [...items].sort((a, b) => {
    if (Math.abs(b.y - a.y) > 3) {
      return b.y - a.y;
    }
    return a.x - b.x;
  });

  const lines: { y: number; height: number; items: RawTextItem[] }[] = [];

  for (const item of sorted) {
    const clean = item.str.replace(/\s+/g, " ");
    if (!clean.trim() && !item.hasEOL) continue;

    const lastLine = lines[lines.length - 1];
    const yTolerance = Math.max(3, (item.height || 10) * 0.45);

    if (lastLine && Math.abs(lastLine.y - item.y) <= yTolerance) {
      lastLine.items.push(item);
      lastLine.height = Math.max(lastLine.height, item.height);
    } else {
      lines.push({
        y: item.y,
        height: item.height || 11,
        items: [item],
      });
    }
  }

  return lines
    .map((line) => {
      line.items.sort((a, b) => a.x - b.x);
      let text = "";
      let prevEndX: number | null = null;

      for (const item of line.items) {
        const chunk = item.str;
        if (!chunk) continue;

        if (prevEndX !== null) {
          const gap = item.x - prevEndX;
          const spaceThreshold = Math.max(1.5, (item.height || 10) * 0.18);
          if (
            gap > spaceThreshold &&
            !text.endsWith(" ") &&
            !chunk.startsWith(" ")
          ) {
            text += " ";
          }
        }

        text += chunk;
        prevEndX = item.x + (item.width || 0);
      }

      return {
        y: line.y,
        height: line.height,
        text: text.replace(/\s+/g, " ").trim(),
      };
    })
    .filter((l) => l.text.length > 0);
}

function assembleBlocksFromLines(lines: TextLine[]): PdfBlock[] {
  if (lines.length === 0) return [];

  const heights = lines
    .map((l) => l.height)
    .filter((h) => h > 0)
    .sort((a, b) => a - b);
  const medianHeight =
    heights.length > 0 ? heights[Math.floor(heights.length / 2)] : 11;

  const blocks: PdfBlock[] = [];
  let currentParagraph: string[] = [];
  let currentList: string[] = [];
  let prevLine: TextLine | null = null;

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      blocks.push({
        type: "paragraph",
        text: currentParagraph.join(" ").replace(/\s+/g, " ").trim(),
      });
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({
        type: "list",
        items: [...currentList],
      });
      currentList = [];
    }
  };

  for (const line of lines) {
    const bulletMatch = line.text.match(/^(?:[•●▪‣\-*]|\d+[.)])\s+(.+)$/);
    const isLargeHeading =
      line.height >= medianHeight * 1.24 && line.text.length <= 120;

    const verticalGap = prevLine ? Math.abs(prevLine.y - line.y) : 0;
    const isParagraphBreak =
      prevLine !== null && verticalGap > medianHeight * 1.65;

    if (isLargeHeading) {
      flushList();
      flushParagraph();
      blocks.push({ type: "heading", text: line.text });
    } else if (bulletMatch) {
      flushParagraph();
      currentList.push(bulletMatch[1].trim());
    } else {
      flushList();
      if (isParagraphBreak) {
        flushParagraph();
      }
      currentParagraph.push(line.text);
    }

    prevLine = line;
  }

  flushList();
  flushParagraph();

  return blocks;
}

export async function extractPdfDocument(
  file: File,
  onProgress?: (currentPage: number, totalPages: number) => void
): Promise<ExtractedPdfDocument> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pages: ExtractedPdfPage[] = [];
  let totalCharacters = 0;

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    onProgress?.(pageNum, pdf.numPages);
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const rawItems: RawTextItem[] = [];
    for (const item of content.items) {
      if ("str" in item && typeof item.str === "string") {
        const transform = item.transform as number[];
        const height =
          typeof item.height === "number" && item.height > 0
            ? item.height
            : Math.abs(transform?.[3] ?? 11);
        rawItems.push({
          str: item.str,
          x: transform?.[4] ?? 0,
          y: transform?.[5] ?? 0,
          width: typeof item.width === "number" ? item.width : 0,
          height,
          hasEOL: "hasEOL" in item ? Boolean(item.hasEOL) : false,
        });
      }
    }

    const lines = groupItemsIntoLines(rawItems);
    const blocks = assembleBlocksFromLines(lines);
    for (const block of blocks) {
      if (block.type === "list") {
        totalCharacters += block.items.join("").length;
      } else {
        totalCharacters += block.text.length;
      }
    }

    pages.push({
      pageNumber: pageNum,
      blocks,
    });
  }

  return {
    fileName: file.name,
    pageCount: pdf.numPages,
    pages,
    isScannedFallback: totalCharacters < 20,
  };
}
