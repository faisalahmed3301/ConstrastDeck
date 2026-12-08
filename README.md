# ContrastDeck

**A plain, customizable reading environment designed around visual comfort.**

ContrastDeck is a low-glare reading and PDF viewer that gives readers control over how digital content looks and feels. It provides customizable contrast, background tones, text colors, and typography to create a more comfortable reading experience.

Instead of forcing everyone into the same bright, dark, or sepia theme, ContrastDeck lets readers adjust the visual environment to match their individual preferences.

---

https://github.com/user-attachments/assets/697eefc8-3ebc-4964-af55-fe93e382b43c

---
## Table of Contents

- [The Problem](#the-problem)
- [Our Purpose](#our-purpose)
- [Key Features](#key-features)
- [Who Is ContrastDeck For?](#who-is-contrastdeck-for)
- [Design Philosophy](#design-philosophy)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Deploy on Vercel](#deploy-on-vercel)
- [A Note on Visual Comfort](#a-note-on-visual-comfort)
- [The Vision](#the-vision)

---

## The Problem

Most digital reading tools rely on conventional display settings: pure-white backgrounds, sharp black text, strong highlights, and limited theme customization.

Although these defaults work for many people, they can feel uncomfortable during extended reading sessions, particularly for those sensitive to glare, harsh contrast, or bright screens.

Common alternatives, such as dark mode and sepia themes, offer some flexibility but still rely on predefined visual combinations. They don't necessarily accommodate everyone's preferences or reading environment.

**Reading comfort is personal, but most reading interfaces treat it as universal.**

ContrastDeck aims to change that.

---

## Our Purpose

ContrastDeck makes digital reading more comfortable, adaptable, and distraction-free by putting visual customization directly in the reader's hands.

The goal is simple: let readers focus on what they're reading instead of struggling with how it looks.

---

## Key Features

### 1. Customizable Contrast

Adjust the visual intensity of the reading interface from **60% to 100%** to create a softer, more balanced appearance. Readers can fine-tune text and background combinations rather than being restricted to extreme black-and-white contrast.

### 2. Personalized Reading Themes

Choose from six low-glare presets or create a personalized color combination using the background and font color pickers:

| Preset | Page Background | Card Surface | Main Text |
|---|---|---|---|
| **Dark Slate** *(Default)* | `#121620` | `#192030` | `#e6ecf5` |
| **Warm Cream** | `#fbf9f5` | `#f3efe6` | `#1e293b` |
| **Charcoal Dark** | `#0e0e11` | `#17171c` | `#ededef` |
| **Soft Sepia** | `#f4ecd8` | `#ece1c6` | `#2b2118` |
| **Plain Light** | `#ffffff` | `#f8fafc` | `#111827` |
| **Forest Night** | `#0f1a17` | `#162622` | `#e2efe9` |

Preferences persist automatically in `localStorage`.

### 3. Minimalist Reading Interface

ContrastDeck prioritizes content over interface decoration:

- Clean layouts and subtle `1px` borders.
- Comfortable spacing and readable typography.
- **Fit Page** toggle to expand from the focused `900px` reading column to full browser width.
- **Fullscreen** mode for distraction-free reading.

### 4. Flexible Typography

Different readers have different typographic preferences. ContrastDeck supports customizable typefaces to make extended reading more adaptable:

- **Computer Modern Serif**
- **Computer Modern Sans**
- **Classic Serif (Georgia)**
- **System Sans-Serif**
- **Monospace (Typewriter)**

### 5. Mathematical Content Support

Reading mathematical and technical material shouldn't mean sacrificing formatting or readability. With **MathJax 3** rendering support, ContrastDeck displays inline (`$...$`, `\(...\)`) and display (`$$...$$`, `\[...\]`) mathematical expressions cleanly in your active ink color.

### 6. Client-Side PDF Reading

Bring your own PDF documents into a customizable reading environment. Using `pdfjs-dist` directly in the browser:

- Extracts text locally with zero server uploads.
- Automatically scrolls to the reading space upon upload.
- Groups lines into structured headings, lists, and paragraphs.
- Detects image-only/scanned PDFs and notifies you when OCR is required.

---

## Who Is ContrastDeck For?

- **Students** — for studying lecture notes, textbooks, and academic PDFs.
- **Researchers** — for reviewing papers, publications, and technical documents.
- **Developers** — for reading documentation, technical references, and mathematical material.
- **Everyday Readers** — for anyone who prefers a calmer and more personalized reading interface.
- **Glare-Sensitive Readers** — for people who find bright screens or harsh visual contrast uncomfortable.

---

## Design Philosophy

| Principle | Our Approach |
|---|---|
| **Comfort First** | Visual comfort is a primary design consideration, not an optional extra. |
| **Personalization** | Readers control their background, text colors, contrast, and typography. |
| **Simplicity** | The interface remains plain, predictable, and distraction-free. |
| **Readability** | Customization preserves clear and structured content. |
| **Flexibility** | No single theme or color combination is imposed on everyone. |

We believe a reading interface should adapt to its reader, not the other way around.

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Lint

```bash
npm run lint
npm run build
npm start
```

---

## Project Structure

```text
├── public/
│   └── pdf.worker.min.mjs        # Client-side pdfjs-dist worker
└── src/
    ├── app/
    │   ├── globals.css           # CSS variables, hero & reader styles
    │   ├── icon.png              # Browser tab icon
    │   ├── layout.tsx            # Computer Modern fonts & MathJax 3 config
    │   └── page.tsx              # Main ContrastDeck app shell
    ├── components/
    │   ├── ContrastDrawer.tsx    # Presets, color pickers, contrast & font drawer
    │   ├── FeatureStrip.tsx      # Architectural showcase & live controls
    │   ├── HeroSection.tsx       # Atmospheric hero & PDF dropzone
    │   ├── Navbar.tsx            # Floating top navigation & quick menus
    │   ├── PdfUploader.tsx       # Parsing progress & scanned-PDF fallback
    │   └── ReaderContent.tsx     # Demo specimen & extracted PDF renderer
    ├── data/
    │   └── demoDocument.ts       # Built-in typography & MathJax specimen
    └── lib/
        ├── pdfExtractor.ts       # Browser-side pdfjs-dist text & block parser
        └── theme.ts              # Presets, contrast blending & localStorage
```

---

## Deploy on Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository into [Vercel](https://vercel.com/new) as a standard Next.js project.
3. Deploy — no custom server or environment variables are required.

---

## A Note on Visual Comfort

ContrastDeck is a reading customization tool, not a medical device or treatment for eye-related conditions. Visual comfort varies between individuals, and no particular theme or color combination is guaranteed to work for everyone.

The purpose is to provide readers with the flexibility to explore and choose the visual settings that feel most comfortable to them.

---

## The Vision

We envision ContrastDeck as a simple, dependable reading environment where people can spend more time engaging with information and less time adjusting to uncomfortable interfaces.

**Less glare. More control. Better reading comfort.**

---

*ContrastDeck — Make reading feel more comfortable.*
