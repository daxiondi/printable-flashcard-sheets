# printable-flashcard-sheets

**Zero-dependency A4 & US Letter printable flashcard, social story, and speech-therapy sheet generator** (2×2 & 3×3 dashed cut lines, bilingual labels, and Ink-Saver B&W print mode).

Works in **Node.js**, **Cloudflare Workers**, **Deno**, **Bun**, or **any browser** — outputs standalone print-ready HTML5 (`@page` CSS for instant browser Save-to-PDF) and millimeter-accurate vector SVG sheets.

**Live Browser Generator (No Install):** [daxiondi.github.io/printable-flashcard-sheets](https://daxiondi.github.io/printable-flashcard-sheets/) — upload local images or load a starter pack, toggle A4/US Letter + 2×2/3×3 + Ink-Saver B&W, and Print/Save PDF in your browser.

> **Want AI-generated consistent-character artwork + instant browser PDFs without writing JSON?**
> - **Free No-Signup Printable Starter Packs (8 Decks, EN/DE/FR/ES):** [deck.pandaslink.com/free-packs](https://deck.pandaslink.com/free-packs?utm_source=github&utm_medium=readme&utm_campaign=printable_sheets)
> - **Online Consistent-Style Studio (EN / DE / FR / ES):** [deck.pandaslink.com](https://deck.pandaslink.com/?utm_source=github&utm_medium=readme&utm_campaign=printable_sheets)

---

## Ready-to-Print Free Classroom & Therapy PDFs (Zero Watermarks)

Download print-ready **US Letter & DIN A4 PDFs** directly from [Release `v1.0.0`](https://github.com/daxiondi/printable-flashcard-sheets/releases/tag/v1.0.0) or preview/print them online:

| Printable Pack | Language & Format | Online Preview & Print Page | Direct PDF Download |
| --- | --- | --- | --- |
| **Autism Daily Visual Schedule & First-Then Cards** | EN · US Letter (Vector) | [Visual Schedule PDF](https://daxiondi.github.io/printable-flashcard-sheets/visual-schedule-autism-pdf.html) | [Download PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-Autism-Visual-Schedule-USLetter.pdf) |
| **Calm-Down Corner Coping Strategies Cards** | EN · US Letter (Vector) | [Calm-Down Corner PDF](https://daxiondi.github.io/printable-flashcard-sheets/calm-down-corner-cards-pdf.html) | [Download PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-Calm-Down-Corner-Cards-USLetter.pdf) |
| **Autism Social Story — Visiting the Dentist** | EN · US Letter (Color + Ink-Saver B&W) | [Dentist Social Story PDF](https://daxiondi.github.io/printable-flashcard-sheets/autism-social-story-pdf.html) | [Color PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-Autism-Dentist-Social-Story-USLetter.pdf) · [B&W PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-Autism-Dentist-Social-Story-InkSaver-BW.pdf) |
| **Speech Therapy Initial S-Blends Articulation Cards** | EN · US Letter (Spoon, Spider, Star, Swing) | [SLP S-Blends PDF](https://daxiondi.github.io/printable-flashcard-sheets/speech-therapy-flashcards-pdf.html) | [Download PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-Speech-Therapy-S-Blends-USLetter.pdf) |
| **Logopädie SCH-Laut Bildkarten** | DE/EN · DIN A4 (Schildkröte, Schmetterling, Schuh, Schaf) | [Logopädie A4 PDF](https://daxiondi.github.io/printable-flashcard-sheets/logopaedie-bildkarten-a4.html) | [Download A4 PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-Logopaedie-SCH-Laut-A4.pdf) |
| **Sozialgeschichte: Besuch beim Zahnarzt (Autismus)** | DE · DIN A4 (Matching Character) | [Print on DeckMint](https://deck.pandaslink.com/api/free-pack/sozialgeschichte-zahnarzt-de?page=A4&utm_source=github&utm_medium=readme&utm_campaign=de_dentist) | [Download A4 PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-DE-Sozialgeschichte-Zahnarzt-A4.pdf) |
| **Scénario Social Autisme (TSA) : Aller chez le dentiste** | FR · A4 (Même personnage) | [Scénario Social PDF](https://daxiondi.github.io/printable-flashcard-sheets/scenario-social-dentiste-pdf.html) | [Download A4 PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-FR-Scenario-Social-Dentiste-A4.pdf) |
| **Historia Social Autismo (TEA): Ir al Dentista** | ES · A4 / Carta (Mismo personaje) | [Historia Social PDF](https://daxiondi.github.io/printable-flashcard-sheets/historia-social-dentista-pdf.html) | [Download A4 PDF](https://github.com/daxiondi/printable-flashcard-sheets/releases/download/v1.0.0/DeckMint-ES-Historia-Social-Dentista-A4.pdf) |

---

## Sample Flashcard Styles

Built for **autism social stories**, **speech-language pathology (SLP / Logopädie / Orthophonie)**, **AAC picture cards**, **bilingual ESL/DaZ decks**, and **homeschool routines**:

| Social Story (Flat Pastel) | Ink-Saver B&W Line Art | German Logopädie / Speech Therapy |
| :---: | :---: | :---: |
| <img src="assets/social-story-flat.jpg" width="220" alt="Social story flashcard illustration of a child brushing teeth" /> | <img src="assets/ink-saver-bw.jpg" width="220" alt="Ink-saver black and white line art flashcard of a child raising hand at desk" /> | <img src="assets/de-logopaedie.jpg" width="220" alt="German speech therapy flashcard illustration of a red toy train crossing a wooden bridge" /> |
| **Brush My Teeth**<br/>*Zähne putzen · Se brosser les dents* | **Raise My Hand**<br/>*Sich melden · Lever la main* | **Die Eisenbahn**<br/>*The toy train · über die Brücke* |

---

## Why This Tool Exists

Teachers, therapists, and edtech developers often need to turn a folder of images + bilingual labels into **cut-ready A4 or US Letter PDF sheets** — without fighting Word table drift, broken page breaks, or heavy headless-Chromium/PDF dependencies.

- **Zero dependencies**: pure TypeScript (`src/print-sheet.ts`) + a tiny Node CLI (`bin/make-sheet.mjs`).
- **Exact millimeter print specs**: true `210 × 297 mm` (A4) and `215.9 × 279.4 mm` (US Letter) `@page` rules and SVG `viewBox` coordinates.
- **2×2 (large social story / AAC)** and **3×3 (compact vocabulary / articulation)** grids with automatic multi-page pagination.
- **Dashed cut lines** (`1.2pt dashed`) and optional card numbering (`1/8`, `2/8`, …).
- **Ink-Saver B&W mode**: converts any full-color deck to crisp high-contrast black-and-white (`grayscale(100%) contrast(155%) brightness(108%)`) to save school printer toner.
- **Bilingual labels & subtitles**: first-class UTF-8 support for English, German (`ä/ö/ü/ß`), French (`é/è/ç`), Spanish (`ñ/á`), and more.
- **Safe by default**: HTML-escapes all titles/captions and blocks unsafe `javascript:` or `data:text/html` image URLs via `safeImageSrc()`.

---

## Quick Start (CLI)

Requires **Node.js 22.18+** (or Node 22.6+ with `--experimental-strip-types`). No `npm install` needed.

```bash
git clone https://github.com/daxiondi/printable-flashcard-sheets.git
cd printable-flashcard-sheets

# 1. Generate a full-color A4 2x2 Social Story sheet (self-contained HTML)
node bin/make-sheet.mjs examples/social-story.json --paper a4 --grid 2x2 --out sheet.html

# 2. Generate an Ink-Saver B&W US Letter 3x3 sheet
node bin/make-sheet.mjs examples/social-story.json --paper letter --grid 3x3 --bw --out sheet-bw.html

# 3. Generate a German Logopädie A4 vector SVG sheet
node bin/make-sheet.mjs examples/logopaedie-de.json --paper a4 --grid 2x2 --format svg --out logopaedie.svg
```

### Printing to PDF
1. Open the generated `sheet.html` in Chrome, Safari, Firefox, or Edge.
2. Click **Download / Print PDF** (the top toolbar hides automatically when printing).
3. Choose **Save as PDF**, match paper size (**A4** or **US Letter**), and keep scale at **100%**.
4. Cut along the dashed lines (or laminate first for durable classroom decks).

> Local relative image paths in your JSON deck (like `../assets/social-story-flat.jpg`) are automatically embedded as base64 `data:` URIs by `bin/make-sheet.mjs`, so your generated `.html` or `.svg` file works completely offline anywhere. Pass `--no-embed` to keep URLs as-is.

### CLI Options

| Flag | Default | Description |
| --- | --- | --- |
| `--paper <a4\|letter>` | `a4` | Paper size (`a4` or `letter` / `us-letter`) |
| `--grid <2x2\|3x3>` | `2x2` | Grid layout: `2x2` (4 cards/page) or `3x3` (9 cards/page) |
| `--bw`, `--ink-saver` | `false` | High-contrast black-and-white Ink-Saver mode |
| `--color` | — | Force full-color mode (overrides deck JSON) |
| `--no-cut-lines` | `false` | Hide dashed scissor cut lines |
| `--numbers` | `false` | Show card index badge (e.g. `1/4`) |
| `--title <text>` | from JSON | Override sheet header & document title |
| `--locale <code>` | `en` | Set `<html lang="...">` (e.g. `en`, `de`, `fr`, `es`) |
| `--watermark <text>` | none | Add subtle diagonal watermark on cards |
| `--footer <text>` | default | Override footer text |
| `--format <html\|svg>` | `html` | Output format (auto-detected when `--out` ends with `.svg`) |
| `--page <n>` | `1` | 1-based page number for single-page SVG export |
| `--no-embed` | `false` | Do not inline local image files as base64 data URIs |
| `--out <path>` | stdout | Write output to a file path |

---

## Deck JSON Format

See [`examples/social-story.json`](examples/social-story.json) and [`examples/logopaedie-de.json`](examples/logopaedie-de.json):

```json
{
  "title": "Morning & Classroom Routine — Social Story Deck",
  "locale": "en",
  "options": {
    "pageSize": "A4",
    "grid": "2x2",
    "showCutLines": true,
    "showCardNumbers": true
  },
  "cards": [
    {
      "id": "brush-teeth",
      "imageUrl": "../assets/social-story-flat.jpg",
      "label": "Brush My Teeth",
      "subtitle": "Zähne putzen · Se brosser les dents"
    }
  ]
}
```

---

## TypeScript / JavaScript API

Use `src/print-sheet.ts` directly inside any TypeScript project, Cloudflare Worker, or Node.js app:

```ts
import {
  renderPrintSheetHtml,
  renderPrintSheetSvg,
  paginateCards,
  type PrintCard,
} from "./src/print-sheet.ts";

const cards: PrintCard[] = [
  {
    imageUrl: "https://example.com/cards/brush-teeth.jpg",
    label: "Brush Teeth",
    subtitle: "Zähne putzen",
  },
  {
    imageUrl: "https://example.com/cards/raise-hand.jpg",
    label: "Raise Hand",
    subtitle: "Sich melden",
  },
];

// Multi-page standalone HTML5 document with exact @page print CSS
const html = renderPrintSheetHtml(cards, {
  title: "Morning Routine Deck",
  pageSize: "A4",      // "A4" | "US_LETTER"
  grid: "2x2",         // "2x2" | "3x3"
  inkSaver: false,     // true for B&W toner-saving print mode
  showCutLines: true,
  showCardNumbers: true,
  locale: "en",
});

// Single-page millimeter-accurate SVG vector sheet
const firstPage = paginateCards(cards, "2x2")[0] ?? [];
const svg = renderPrintSheetSvg(firstPage, {
  title: "Morning Routine Deck",
  pageSize: "A4",
  grid: "2x2",
  inkSaver: true,
});
```

---

## A4 & US Letter Cut-Line Specifications

| Spec | A4 (`A4`) | US Letter (`US_LETTER`) |
| --- | --- | --- |
| Physical page size | `210 × 297 mm` | `215.9 × 279.4 mm` (`8.5 × 11 in`) |
| `@page` CSS rule | `size: A4 portrait; margin: 10mm;` | `size: letter portrait; margin: 10mm;` |
| Printable area | `190 × 277 mm` | `195.9 × 259.4 mm` |
| Card grid gap | `3 mm` | `3 mm` |
| Cut-line stroke | `1.2pt dashed` (`stroke-dasharray="3 2.5"` in SVG) | `1.2pt dashed` (`stroke-dasharray="3 2.5"` in SVG) |
| 2×2 card typography | `15pt` label / `11.5pt` subtitle (4 cards/page) | `15pt` label / `11.5pt` subtitle (4 cards/page) |
| 3×3 card typography | `11.5pt` label / `9pt` subtitle (9 cards/page) | `11.5pt` label / `9pt` subtitle (9 cards/page) |
| Ink-Saver B&W filter | `grayscale(100%) contrast(155%) brightness(108%)` | `grayscale(100%) contrast(155%) brightness(108%)` |

---

## Running Tests

```bash
npm test
```

Runs unit tests for pagination, A4/US Letter CSS specs, Ink-Saver B&W filtering, XSS/URL sanitization, millimeter SVG generation, and CLI integration tests using Node's built-in `node:test` runner.

---

## Want AI-Generated Consistent-Character Artwork + Instant Browser PDFs Without Writing JSON?

This repository powers the print layout engine behind **DeckMint**, an educator-friendly web studio for creating consistent-character social stories, speech therapy decks, and bilingual flashcards in seconds:

- **Free No-Signup Printable Starter Packs:** [https://deck.pandaslink.com/free-packs](https://deck.pandaslink.com/free-packs?utm_source=github&utm_medium=readme&utm_campaign=printable_sheets)
- **Online Consistent-Style Studio (EN / DE / FR / ES):** [https://deck.pandaslink.com](https://deck.pandaslink.com/?utm_source=github&utm_medium=readme&utm_campaign=printable_sheets)

## License

[MIT](LICENSE)
