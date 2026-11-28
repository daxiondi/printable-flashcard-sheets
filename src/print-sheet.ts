// Zero-dependency print-ready A4 / US Letter flashcard & social story sheet generator.
// Outputs both:
//   1. `renderPrintSheetHtml(...)`: standalone HTML5 document with exact `@page` print CSS so teachers
//      click "Print / Save as PDF" and get a cut-ready A4 or US Letter deck (color or ink-saver B&W).
//   2. `renderPrintSheetSvg(...)`: single-page vector SVG sheet sized in millimeters for direct export or preview.

export type PageSize = "A4" | "US_LETTER";
export type GridLayout = "2x2" | "3x3";

export interface PrintCard {
  id?: string;
  imageUrl: string;
  label: string;
  subtitle?: string; // optional bilingual subtitle (e.g. "Der Zahnarzt" / "El dentista")
  cardNumber?: number;
}

export interface PrintSheetOptions {
  title?: string;
  pageSize?: PageSize;
  grid?: GridLayout;
  inkSaver?: boolean;
  showCutLines?: boolean;
  showCardNumbers?: boolean;
  watermark?: string;
  footerNote?: string;
  locale?: string;
}

export interface PageSpec {
  id: PageSize;
  label: string;
  cssPageSize: string;
  widthMm: number;
  heightMm: number;
  marginMm: number;
}

export const PAGE_SPECS: Record<PageSize, PageSpec> = {
  A4: {
    id: "A4",
    label: "A4 (210 × 297 mm)",
    cssPageSize: "A4 portrait",
    widthMm: 210,
    heightMm: 297,
    marginMm: 10,
  },
  US_LETTER: {
    id: "US_LETTER",
    label: "US Letter (8.5 × 11 in)",
    cssPageSize: "letter portrait",
    widthMm: 215.9,
    heightMm: 279.4,
    marginMm: 10,
  },
};

export function gridDimensions(grid: GridLayout): { cols: number; rows: number; perPage: number } {
  return grid === "3x3"
    ? { cols: 3, rows: 3, perPage: 9 }
    : { cols: 2, rows: 2, perPage: 4 };
}

export function paginateCards(cards: readonly PrintCard[], grid: GridLayout = "2x2"): PrintCard[][] {
  const { perPage } = gridDimensions(grid);
  if (cards.length === 0) return [];
  const pages: PrintCard[][] = [];
  for (let i = 0; i < cards.length; i += perPage) {
    pages.push(cards.slice(i, i + perPage));
  }
  return pages;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Only allows http(s), root-relative paths, or base64/raster image data URIs.
 * Prevents `javascript:` or `data:text/html` injection in rendered print sheets.
 */
export function safeImageSrc(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed)) return trimmed;
  return "";
}

/**
 * Renders a complete, print-ready A4 or US Letter HTML document with `@page` rules,
 * dashed cut lines, optional bilingual subtitles, optional ink-saver B&W mode, and pagination.
 */
export function renderPrintSheetHtml(
  cards: readonly PrintCard[],
  options: PrintSheetOptions = {},
): string {
  const pageSize: PageSize = options.pageSize ?? "A4";
  const grid: GridLayout = options.grid ?? "2x2";
  const inkSaver = Boolean(options.inkSaver);
  const showCutLines = options.showCutLines ?? true;
  const showCardNumbers = Boolean(options.showCardNumbers);
  const title = options.title?.trim() || "DeckMint Printable Flashcards";
  const locale = (options.locale?.trim() || "en").replace(/[^a-zA-Z-]/g, "");
  const watermark = options.watermark?.trim() || "";
  const footerNote = options.footerNote?.trim() || "";

  const spec = PAGE_SPECS[pageSize];
  const { cols, rows, perPage } = gridDimensions(grid);
  const pages = paginateCards(cards, grid);
  const totalCards = cards.length;

  const usableWidthMm = +(spec.widthMm - spec.marginMm * 2).toFixed(2);
  const usableHeightMm = +(spec.heightMm - spec.marginMm * 2).toFixed(2);
  const labelFontPt = grid === "3x3" ? 11.5 : 15;
  const subtitleFontPt = grid === "3x3" ? 9 : 11.5;

  const pagesMarkup = pages
    .map((pageCards, pageIndex) => {
      const cells: string[] = [];
      for (let slot = 0; slot < perPage; slot++) {
        const card = pageCards[slot];
        if (!card) {
          cells.push(`<div class="card-slot card-slot--empty" aria-hidden="true"></div>`);
          continue;
        }
        const cardNum = card.cardNumber ?? pageIndex * perPage + slot + 1;
        const src = safeImageSrc(card.imageUrl);
        const safeLabel = escapeHtml(card.label);
        const safeSubtitle = card.subtitle?.trim() ? escapeHtml(card.subtitle.trim()) : "";
        const imgTag = src
          ? `<img class="card-img" src="${escapeHtml(src)}" alt="${safeLabel}" />`
          : `<div class="card-img-placeholder" aria-label="Missing illustration"></div>`;

        cells.push(`
        <article class="card-slot${showCutLines ? " card-slot--cut" : ""}">
          ${showCardNumbers ? `<span class="card-num">${cardNum}/${totalCards}</span>` : ""}
          <div class="card-art">
            ${imgTag}
            ${watermark ? `<div class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</div>` : ""}
          </div>
          <div class="card-caption">
            <div class="card-label">${safeLabel}</div>
            ${safeSubtitle ? `<div class="card-subtitle">${safeSubtitle}</div>` : ""}
          </div>
        </article>`);
      }

      return `
    <section class="sheet" data-page="${pageIndex + 1}" data-size="${spec.id}" data-grid="${grid}">
      <header class="sheet-header">
        <span class="sheet-title">${escapeHtml(title)}</span>
        <span class="sheet-meta">${spec.id === "A4" ? "A4" : "US Letter"} · ${grid} · ${inkSaver ? "Ink-Saver B&amp;W" : "Full Color"} · Page ${pageIndex + 1} of ${pages.length}</span>
      </header>
      <div class="card-grid">
        ${cells.join("\n")}
      </div>
      <footer class="sheet-footer">
        <span>${showCutLines ? "✂ Cut along dashed lines" : "DeckMint Print Sheet"}</span>
        <span>${escapeHtml(footerNote || watermark || "DeckMint — Print-Ready Classroom Deck")}</span>
      </footer>
    </section>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: ${spec.cssPageSize};
      margin: ${spec.marginMm}mm;
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: ${inkSaver ? "#ffffff" : "#f1f5f9"};
      color: #0f172a;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 18px;
      background: #0f172a;
      color: #f8fafc;
      font-size: 14px;
    }

    .toolbar-btn {
      appearance: none;
      border: 0;
      border-radius: 8px;
      background: #10b981;
      color: #052e16;
      font-weight: 700;
      font-size: 14px;
      padding: 8px 16px;
      cursor: pointer;
    }

    .sheet {
      width: ${usableWidthMm}mm;
      height: ${usableHeightMm}mm;
      margin: 14px auto;
      padding: 0;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.12);
      break-after: page;
      page-break-after: always;
    }

    .sheet:last-of-type {
      break-after: auto;
      page-break-after: auto;
    }

    .sheet-header,
    .sheet-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8.5pt;
      color: ${inkSaver ? "#000000" : "#475569"};
      padding: 1.5mm 1mm;
      flex: 0 0 auto;
    }

    .sheet-title {
      font-weight: 700;
      color: #000000;
    }

    .card-grid {
      flex: 1 1 auto;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(${cols}, minmax(0, 1fr));
      grid-template-rows: repeat(${rows}, minmax(0, 1fr));
      gap: 3mm;
      padding: 1mm 0;
    }

    .card-slot {
      position: relative;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border-radius: 3mm;
      overflow: hidden;
      padding: 3mm;
      border: 1px solid ${inkSaver ? "#000000" : "#cbd5e1"};
    }

    .card-slot--cut {
      border: 1.2pt dashed ${inkSaver ? "#000000" : "#64748b"};
    }

    .card-slot--empty {
      border: 0;
      background: transparent;
    }

    .card-num {
      position: absolute;
      top: 2mm;
      right: 2.5mm;
      z-index: 2;
      font-size: 8pt;
      font-weight: 700;
      padding: 0.5mm 1.8mm;
      border-radius: 999px;
      background: #ffffff;
      color: #000000;
      border: 0.75pt solid #000000;
    }

    .card-art {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: 2mm;
      background: #ffffff;
    }

    .card-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;${inkSaver ? "\n      filter: grayscale(100%) contrast(155%) brightness(108%);" : ""}
    }

    .card-img-placeholder {
      width: 100%;
      height: 100%;
      background: #f8fafc;
      border: 1px dotted #94a3b8;
    }

    .card-watermark {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transform: rotate(-24deg);
      font-size: ${grid === "3x3" ? "10pt" : "14pt"};
      font-weight: 800;
      letter-spacing: 0.04em;
      color: rgba(15, 23, 42, 0.24);
      pointer-events: none;
      text-align: center;
    }

    .card-caption {
      flex: 0 0 auto;
      text-align: center;
      padding-top: 2.2mm;
      border-top: 0.6pt solid ${inkSaver ? "#000000" : "#e2e8f0"};
      margin-top: 2mm;
    }

    .card-label {
      font-size: ${labelFontPt}pt;
      font-weight: 800;
      line-height: 1.2;
      color: #000000;
      word-break: break-word;
    }

    .card-subtitle {
      font-size: ${subtitleFontPt}pt;
      font-weight: 500;
      line-height: 1.2;
      margin-top: 0.8mm;
      color: ${inkSaver ? "#111111" : "#334155"};
      word-break: break-word;
    }

    @media print {
      html, body {
        background: #ffffff;
      }
      .toolbar {
        display: none !important;
      }
      .sheet {
        margin: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body class="${inkSaver ? "mode-ink-saver" : "mode-color"}">
  <div class="toolbar">
    <span><strong>${escapeHtml(title)}</strong> · ${spec.label} · ${grid} · ${inkSaver ? "Ink-Saver B&amp;W" : "Color"} (${pages.length} ${pages.length === 1 ? "page" : "pages"})</span>
    <button class="toolbar-btn" type="button" onclick="window.print()">Download / Print PDF</button>
  </div>
  ${pagesMarkup}
</body>
</html>`;
}

/**
 * Renders a single page of cards as a crisp, millimeter-accurate SVG print sheet.
 * Useful for vector PDF pipelines, preview thumbnails, or downloadable SVG sheets.
 */
export function renderPrintSheetSvg(
  pageCards: readonly PrintCard[],
  options: PrintSheetOptions = {},
): string {
  const pageSize: PageSize = options.pageSize ?? "A4";
  const grid: GridLayout = options.grid ?? "2x2";
  const inkSaver = Boolean(options.inkSaver);
  const showCutLines = options.showCutLines ?? true;
  const title = options.title?.trim() || "DeckMint Printable Flashcards";
  const watermark = options.watermark?.trim() || "";

  const spec = PAGE_SPECS[pageSize];
  const { cols, rows, perPage } = gridDimensions(grid);
  const margin = spec.marginMm;
  const headerH = 8;
  const gap = 3;
  const innerW = spec.widthMm - margin * 2;
  const innerH = spec.heightMm - margin * 2 - headerH;
  const cellW = (innerW - gap * (cols - 1)) / cols;
  const cellH = (innerH - gap * (rows - 1)) / rows;
  const captionH = grid === "3x3" ? 16 : 22;
  const labelSize = grid === "3x3" ? 4.2 : 5.6;
  const subtitleSize = grid === "3x3" ? 3.2 : 4.2;

  const cardsToRender = pageCards.slice(0, perPage);
  const cardNodes = cardsToRender
    .map((card, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = +(margin + col * (cellW + gap)).toFixed(2);
      const y = +(margin + headerH + row * (cellH + gap)).toFixed(2);
      const pad = 3;
      const imgX = +(x + pad).toFixed(2);
      const imgY = +(y + pad).toFixed(2);
      const imgW = +(cellW - pad * 2).toFixed(2);
      const imgH = +(cellH - pad * 2 - captionH).toFixed(2);
      const centerX = +(x + cellW / 2).toFixed(2);
      const labelY = +(y + cellH - captionH + (card.subtitle ? 8 : 11)).toFixed(2);
      const subtitleY = +(labelY + (grid === "3x3" ? 4.8 : 6.2)).toFixed(2);

      const src = safeImageSrc(card.imageUrl);
      const strokeColor = inkSaver ? "#000000" : "#64748b";
      const dashAttr = showCutLines ? ` stroke-dasharray="3 2.5"` : "";
      const filterAttr = inkSaver ? ` filter="url(#ink-saver-bw)"` : "";

      const imageNode = src
        ? `<image href="${escapeHtml(src)}" x="${imgX}" y="${imgY}" width="${imgW}" height="${imgH}" preserveAspectRatio="xMidYMid meet"${filterAttr} />`
        : `<rect x="${imgX}" y="${imgY}" width="${imgW}" height="${imgH}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.3" />`;

      const watermarkNode = watermark
        ? `<text x="${centerX}" y="${+(imgY + imgH / 2).toFixed(2)}" text-anchor="middle" font-size="${grid === "3x3" ? 4 : 5.5}" font-weight="700" fill="#0f172a" fill-opacity="0.22" transform="rotate(-24 ${centerX} ${+(imgY + imgH / 2).toFixed(2)})">${escapeHtml(watermark)}</text>`
        : "";

      const subtitleNode = card.subtitle?.trim()
        ? `<text x="${centerX}" y="${subtitleY}" text-anchor="middle" font-size="${subtitleSize}" font-weight="500" fill="${inkSaver ? "#111111" : "#334155"}">${escapeHtml(card.subtitle.trim())}</text>`
        : "";

      return `  <g class="svg-card">
    <rect x="${x}" y="${y}" width="${+cellW.toFixed(2)}" height="${+cellH.toFixed(2)}" rx="3" fill="#ffffff" stroke="${strokeColor}" stroke-width="0.45"${dashAttr} />
    ${imageNode}
    ${watermarkNode}
    <text x="${centerX}" y="${labelY}" text-anchor="middle" font-size="${labelSize}" font-weight="700" fill="#000000">${escapeHtml(card.label)}</text>
    ${subtitleNode}
  </g>`;
    })
    .join("\n");

  const defs = inkSaver
    ? `  <defs>
    <filter id="ink-saver-bw">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.55" intercept="-0.2" />
        <feFuncG type="linear" slope="1.55" intercept="-0.2" />
        <feFuncB type="linear" slope="1.55" intercept="-0.2" />
      </feComponentTransfer>
    </filter>
  </defs>\n`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.widthMm}mm" height="${spec.heightMm}mm" viewBox="0 0 ${spec.widthMm} ${spec.heightMm}" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif">
${defs}  <rect x="0" y="0" width="${spec.widthMm}" height="${spec.heightMm}" fill="#ffffff" />
  <text x="${margin}" y="${margin + 4.5}" font-size="3.6" font-weight="700" fill="#000000">${escapeHtml(title)}</text>
  <text x="${+(spec.widthMm - margin).toFixed(2)}" y="${margin + 4.5}" text-anchor="end" font-size="3.1" fill="${inkSaver ? "#000000" : "#475569"}">${spec.id === "A4" ? "A4" : "US Letter"} · ${grid} · ${inkSaver ? "Ink-Saver B&amp;W" : "Color"}</text>
${cardNodes}
</svg>`;
}
