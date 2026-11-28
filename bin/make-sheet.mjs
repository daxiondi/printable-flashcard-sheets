#!/usr/bin/env node
/**
 * Zero-dependency CLI for generating print-ready A4 / US Letter flashcard sheets (HTML or SVG).
 *
 * Example:
 *   node bin/make-sheet.mjs examples/social-story.json --paper a4 --grid 2x2 --bw --out sheet.html
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import {
  paginateCards,
  renderPrintSheetHtml,
  renderPrintSheetSvg,
} from "../src/print-sheet.ts";

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function printHelp() {
  console.log(`printable-flashcard-sheets — Zero-dependency A4 / US Letter flashcard sheet generator

Usage:
  node bin/make-sheet.mjs <deck.json> [options]

Options:
  --paper <a4|letter>   Paper size (default: a4, or deck JSON option)
  --grid <2x2|3x3>      Cards per page layout: 2x2 (4/page) or 3x3 (9/page) (default: 2x2)
  --bw, --ink-saver     Enable high-contrast Ink-Saver B&W print mode
  --color               Force full-color mode (overrides deck JSON)
  --no-cut-lines        Hide dashed cut lines around cards
  --numbers             Show card numbers (e.g. 1/4)
  --title <text>        Override sheet title
  --locale <code>       HTML lang attribute (e.g. en, de, fr, es)
  --watermark <text>    Add subtle diagonal watermark text
  --footer <text>       Custom footer note
  --format <html|svg>   Output format (auto-detected from --out *.svg, default: html)
  --page <n>            1-based page number when using --format svg (default: 1)
  --no-embed            Do not inline local image files as base64 data URIs
  --out <file>          Write output to file (defaults to stdout)
  -h, --help            Show this help message

Examples:
  node bin/make-sheet.mjs examples/social-story.json --paper a4 --grid 2x2 --out sheet.html
  node bin/make-sheet.mjs examples/social-story.json --paper letter --grid 3x3 --bw --out sheet.html
  node bin/make-sheet.mjs examples/logopaedie-de.json --format svg --out sheet.svg`);
}

function normalizePaper(raw) {
  const value = String(raw ?? "").trim().toLowerCase();
  if (value === "a4") return "A4";
  if (value === "letter" || value === "us-letter" || value === "us_letter") return "US_LETTER";
  throw new Error(`Unsupported --paper "${raw}". Expected "a4" or "letter".`);
}

function normalizeGrid(raw) {
  const value = String(raw ?? "").trim().toLowerCase();
  if (value === "2x2" || value === "3x3") return value;
  throw new Error(`Unsupported --grid "${raw}". Expected "2x2" or "3x3".`);
}

function parseArgs(argv) {
  const args = {
    input: "",
    paper: undefined,
    grid: undefined,
    inkSaver: undefined,
    showCutLines: undefined,
    showCardNumbers: undefined,
    title: undefined,
    locale: undefined,
    watermark: undefined,
    footerNote: undefined,
    format: undefined,
    page: 1,
    embed: true,
    out: "",
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    const nextValue = () => {
      if (i + 1 >= argv.length) {
        throw new Error(`Missing value for option ${token}`);
      }
      return argv[++i];
    };

    switch (token) {
      case "-h":
      case "--help":
        args.help = true;
        break;
      case "--paper":
        args.paper = normalizePaper(nextValue());
        break;
      case "--grid":
        args.grid = normalizeGrid(nextValue());
        break;
      case "--bw":
      case "--ink-saver":
        args.inkSaver = true;
        break;
      case "--color":
        args.inkSaver = false;
        break;
      case "--no-cut-lines":
        args.showCutLines = false;
        break;
      case "--cut-lines":
        args.showCutLines = true;
        break;
      case "--numbers":
        args.showCardNumbers = true;
        break;
      case "--title":
        args.title = nextValue();
        break;
      case "--locale":
        args.locale = nextValue();
        break;
      case "--watermark":
        args.watermark = nextValue();
        break;
      case "--footer":
        args.footerNote = nextValue();
        break;
      case "--format": {
        const fmt = nextValue().toLowerCase();
        if (fmt !== "html" && fmt !== "svg") {
          throw new Error(`Unsupported --format "${fmt}". Expected "html" or "svg".`);
        }
        args.format = fmt;
        break;
      }
      case "--page": {
        const pageNum = Number.parseInt(nextValue(), 10);
        if (!Number.isFinite(pageNum) || pageNum < 1) {
          throw new Error(`--page must be a positive integer.`);
        }
        args.page = pageNum;
        break;
      }
      case "--no-embed":
        args.embed = false;
        break;
      case "--out":
      case "-o":
        args.out = nextValue();
        break;
      default:
        if (token.startsWith("-")) {
          throw new Error(`Unknown option: ${token}`);
        }
        if (!args.input) {
          args.input = token;
        } else {
          throw new Error(`Unexpected extra argument: ${token}`);
        }
        break;
    }
  }

  return args;
}

function resolveCardImage(imageUrl, baseDir, shouldEmbed) {
  const raw = String(imageUrl ?? "").trim();
  if (!raw || !shouldEmbed) return raw;
  if (/^(https?:\/\/|data:)/i.test(raw)) return raw;

  const candidates = [resolve(baseDir, raw), resolve(process.cwd(), raw)];
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      const mime = MIME_BY_EXT[extname(candidate).toLowerCase()];
      if (!mime) {
        throw new Error(`Unsupported local image extension for "${raw}".`);
      }
      const base64 = readFileSync(candidate).toString("base64");
      return `data:${mime};base64,${base64}`;
    }
  }

  return raw;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  const inputPath = resolve(process.cwd(), args.input);
  if (!existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const parsed = JSON.parse(readFileSync(inputPath, "utf8"));
  const deck = Array.isArray(parsed) ? { cards: parsed } : parsed;
  if (!deck || !Array.isArray(deck.cards)) {
    throw new Error(`Deck JSON must be an array of cards or an object containing a "cards" array.`);
  }

  const baseDir = dirname(inputPath);
  const cards = deck.cards.map((card, index) => {
    if (!card || typeof card !== "object" || typeof card.label !== "string") {
      throw new Error(`Card at index ${index} must be an object with a string "label".`);
    }
    return {
      ...card,
      imageUrl: resolveCardImage(card.imageUrl ?? "", baseDir, args.embed),
    };
  });

  const deckOpts = deck.options && typeof deck.options === "object" ? deck.options : {};
  const options = {
    title: args.title ?? deck.title ?? deckOpts.title,
    locale: args.locale ?? deck.locale ?? deckOpts.locale,
    pageSize: args.paper ?? (deckOpts.pageSize ? normalizePaper(deckOpts.pageSize) : "A4"),
    grid: args.grid ?? (deckOpts.grid ? normalizeGrid(deckOpts.grid) : "2x2"),
    inkSaver: args.inkSaver ?? Boolean(deckOpts.inkSaver),
    showCutLines: args.showCutLines ?? (deckOpts.showCutLines ?? true),
    showCardNumbers: args.showCardNumbers ?? Boolean(deckOpts.showCardNumbers),
    watermark: args.watermark ?? deckOpts.watermark,
    footerNote: args.footerNote ?? deckOpts.footerNote,
  };

  const format =
    args.format ??
    (args.out && extname(args.out).toLowerCase() === ".svg" ? "svg" : "html");

  const pages = paginateCards(cards, options.grid);
  let output;
  if (format === "svg") {
    const pageCards = pages[args.page - 1] ?? [];
    output = renderPrintSheetSvg(pageCards, options);
  } else {
    output = renderPrintSheetHtml(cards, options);
  }

  if (args.out) {
    const outPath = resolve(process.cwd(), args.out);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, output, "utf8");
    const pageCount = Math.max(1, pages.length);
    const modeLabel = options.inkSaver ? "Ink-Saver B&W" : "Full Color";
    const paperLabel = options.pageSize === "US_LETTER" ? "US Letter" : "A4";
    console.error(
      `Wrote ${args.out} (${format.toUpperCase()} · ${paperLabel} · ${options.grid} · ${cards.length} cards · ${pageCount} ${pageCount === 1 ? "page" : "pages"} · ${modeLabel})`,
    );
  } else {
    process.stdout.write(output);
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
