export interface DemoListItem {
  lead?: string;
  text: string;
}

export interface DemoTable {
  headers: string[];
  rows: string[][];
}

export interface DemoCard {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: DemoListItem[];
  formula?: string;
  table?: DemoTable;
}

export interface DemoSection {
  id: string;
  subtitle: string;
  title: string;
  cards: DemoCard[];
}

export interface DemoDocument {
  title: string;
  meta: string;
  sections: DemoSection[];
}

export const DEMO_DOCUMENT: DemoDocument = {
  title: "Typography & Contrast Specimen",
  meta: "Demo Document · Computer Modern · MathJax 3",
  sections: [
    {
      id: "sec-1",
      subtitle: "01 · Surface Calibration",
      title: "Low-Glare Palette Reference",
      cards: [
        {
          id: "card-1-1",
          title: "Calibrated Presets",
          paragraphs: [
            "Each preset pairs a muted canvas with 1px structural borders and proportional foreground dimming.",
          ],
          table: {
            headers: ["Preset", "Page", "Card", "Ink", "Profile"],
            rows: [
              ["Dark Slate", "#121620", "#192030", "#e6ecf5", "Night / Technical"],
              ["Warm Cream", "#fbf9f5", "#f3efe6", "#1e293b", "Daylight / Paper"],
              ["Soft Sepia", "#f4ecd8", "#ece1c6", "#2b2118", "Long-Form"],
              ["Forest Night", "#0f1a17", "#162622", "#e2efe9", "Low-Light"],
            ],
          },
        },
      ],
    },
    {
      id: "sec-2",
      subtitle: "02 · Mathematical Typesetting",
      title: "Equations & Luminance Blending",
      cards: [
        {
          id: "card-2-1",
          title: "Inline & Display MathJax",
          paragraphs: [
            "Inline expressions such as $E = mc^2$ and $\\eta = W_{\\text{out}} / Q_{\\text{in}}$ render in the active foreground ink.",
          ],
          formula:
            "$$Q = \\text{ACH} \\times V, \\qquad L = 0.299\\,R + 0.587\\,G + 0.114\\,B$$",
          bullets: [
            {
              lead: "Foreground Interpolation:",
              text: "Linearly blends ink toward page background between 60% and 100%.",
            },
            {
              lead: "Client-Side PDF:",
              text: "Extracts selectable text locally via pdfjs-dist with zero server upload.",
            },
          ],
        },
      ],
    },
  ],
};
