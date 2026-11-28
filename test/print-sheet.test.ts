import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PAGE_SPECS,
  gridDimensions,
  paginateCards,
  renderPrintSheetHtml,
  renderPrintSheetSvg,
  safeImageSrc,
  type PrintCard,
} from "../src/print-sheet.ts";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const SAMPLE_CARDS: PrintCard[] = [
  {
    imageUrl: "https://cdn.example.com/cards/brush-teeth.png",
    label: "Brush Teeth",
    subtitle: "Zähne putzen",
  },
  {
    imageUrl: "https://cdn.example.com/cards/wash-hands.png",
    label: "Wash Hands",
    subtitle: "Hände waschen",
  },
  {
    imageUrl: "https://cdn.example.com/cards/dentist.png",
    label: "Visit the Dentist",
    subtitle: "Zum Zahnarzt gehen",
  },
  {
    imageUrl: "https://cdn.example.com/cards/quiet-break.png",
    label: "Quiet Break",
    subtitle: "Ruhepause",
  },
  {
    imageUrl: "https://cdn.example.com/cards/line-up.png",
    label: "Wait in Line",
    subtitle: "Anstehen",
  },
];

test("PAGE_SPECS and gridDimensions define exact A4 and US Letter measurements", () => {
  assert.equal(PAGE_SPECS.A4.widthMm, 210);
  assert.equal(PAGE_SPECS.A4.heightMm, 297);
  assert.equal(PAGE_SPECS.US_LETTER.widthMm, 215.9);
  assert.equal(PAGE_SPECS.US_LETTER.heightMm, 279.4);
  assert.deepEqual(gridDimensions("2x2"), { cols: 2, rows: 2, perPage: 4 });
  assert.deepEqual(gridDimensions("3x3"), { cols: 3, rows: 3, perPage: 9 });
});

test("paginateCards chunks 2x2 (4/page) and 3x3 (9/page) accurately", () => {
  assert.deepEqual(paginateCards([], "2x2"), []);

  const pages2x2 = paginateCards(SAMPLE_CARDS, "2x2");
  assert.equal(pages2x2.length, 2);
  assert.equal(pages2x2[0].length, 4);
  assert.equal(pages2x2[1].length, 1);

  const tenCards = [...SAMPLE_CARDS, ...SAMPLE_CARDS];
  const pages3x3 = paginateCards(tenCards, "3x3");
  assert.equal(pages3x3.length, 2);
  assert.equal(pages3x3[0].length, 9);
  assert.equal(pages3x3[1].length, 1);
});

test("renderPrintSheetHtml produces valid A4 2x2 print CSS with dashed cut lines and bilingual subtitles", () => {
  const html = renderPrintSheetHtml(SAMPLE_CARDS, {
    title: "Morning Routine Deck",
    pageSize: "A4",
    grid: "2x2",
    showCutLines: true,
    showCardNumbers: true,
  });

  assert.match(html, /@page\s*\{\s*size:\s*A4 portrait;\s*margin:\s*10mm;/);
  assert.match(html, /grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(html, /border:\s*1\.2pt dashed/);
  assert.match(html, /Brush Teeth/);
  assert.match(html, /Zähne putzen/);
  assert.match(html, /Page 1 of 2/);
  assert.match(html, /Page 2 of 2/);
  assert.match(html, /1\/5/);
  assert.doesNotMatch(html, /grayscale\(100%\)/);
});

test("renderPrintSheetHtml supports US Letter 3x3 and Ink-Saver B&W grayscale filter", () => {
  const html = renderPrintSheetHtml(SAMPLE_CARDS, {
    title: "Articulation S-Blends",
    pageSize: "US_LETTER",
    grid: "3x3",
    inkSaver: true,
    watermark: "Free Preview",
  });

  assert.match(html, /@page\s*\{\s*size:\s*letter portrait;/);
  assert.match(html, /grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(html, /filter:\s*grayscale\(100%\) contrast\(155%\) brightness\(108%\)/);
  assert.match(html, /mode-ink-saver/);
  assert.match(html, /Free Preview/);
});

test("safeImageSrc and renderPrintSheetHtml escape HTML and block javascript: URLs", () => {
  assert.equal(safeImageSrc("javascript:alert(1)"), "");
  assert.equal(safeImageSrc("data:text/html,<script>alert(1)</script>"), "");
  assert.equal(safeImageSrc("https://cdn.example.com/a.png"), "https://cdn.example.com/a.png");
  assert.equal(safeImageSrc("/assets/card-1.png"), "/assets/card-1.png");

  const html = renderPrintSheetHtml(
    [
      {
        imageUrl: "javascript:alert(1)",
        label: `<script>alert("xss")</script>`,
        subtitle: `A & B "quoted"`,
      },
    ],
    { title: `<b>Deck</b>` },
  );

  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /javascript:alert/);
  assert.match(html, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/);
  assert.match(html, /A &amp; B &quot;quoted&quot;/);
});

test("renderPrintSheetSvg generates valid millimeter SVG with dashed cut lines and ink-saver filter", () => {
  const svg = renderPrintSheetSvg(SAMPLE_CARDS.slice(0, 4), {
    title: "Logopädie SCH-Laut",
    pageSize: "A4",
    grid: "2x2",
    inkSaver: true,
    showCutLines: true,
  });

  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="210mm" height="297mm"/);
  assert.match(svg, /<filter id="ink-saver-bw">/);
  assert.match(svg, /stroke-dasharray="3 2\.5"/);
  assert.match(svg, /Brush Teeth/);
  assert.match(svg, /Zähne putzen/);
  assert.match(svg, /<\/svg>$/);
});

test("CLI make-sheet.mjs generates self-contained HTML and SVG sheets from example JSON", () => {
  const dir = mkdtempSync(join(tmpdir(), "printable-sheets-test-"));
  try {
    const htmlOut = join(dir, "social-story.html");
    execFileSync(
      process.execPath,
      [
        join(REPO_ROOT, "bin/make-sheet.mjs"),
        join(REPO_ROOT, "examples/social-story.json"),
        "--paper",
        "a4",
        "--grid",
        "2x2",
        "--bw",
        "--out",
        htmlOut,
      ],
      { encoding: "utf8" },
    );

    const html = readFileSync(htmlOut, "utf8");
    assert.match(html, /@page\s*\{\s*size:\s*A4 portrait;/);
    assert.match(html, /data:image\/jpeg;base64,/);
    assert.match(html, /Brush My Teeth/);
    assert.match(html, /mode-ink-saver/);

    const svgOut = join(dir, "logopaedie.svg");
    execFileSync(
      process.execPath,
      [
        join(REPO_ROOT, "bin/make-sheet.mjs"),
        join(REPO_ROOT, "examples/logopaedie-de.json"),
        "--paper",
        "letter",
        "--grid",
        "3x3",
        "--format",
        "svg",
        "--out",
        svgOut,
      ],
      { encoding: "utf8" },
    );

    const svg = readFileSync(svgOut, "utf8");
    assert.match(svg, /width="215\.9mm" height="279\.4mm"/);
    assert.match(svg, /Die Eisenbahn/);
    assert.match(svg, /data:image\/jpeg;base64,/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
