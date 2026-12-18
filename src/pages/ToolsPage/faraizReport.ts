/**
 * faraizReport.ts — detailed Faraiz report rendering + downloads.
 * No new dependencies, works offline:
 *  - PNG: the report is drawn on a <canvas> (Bangla via the page fonts,
 *    awaited through document.fonts) and saved with canvas.toBlob().
 *  - PDF: the same canvas is sliced into A4 pages, each slice encoded as
 *    JPEG and embedded (DCTDecode) into a hand-written PDF — a direct
 *    download, no print dialog / popup needed.
 */
import type { FaraizReport } from "./calculators";

export interface FaraizReportMeta {
  /** e.g. "১৮ ডিসেম্বর ২০২৬" */
  dateLabel: string;
  /** e.g. "পুরুষ" / "নারী" */
  deceasedLabel: string;
  /** e.g. "স্ত্রী, পিতা, মাতা, ছেলে ১, মেয়ে ২" */
  heirsLabel: string;
  /** e.g. "১০০ শতাংশ / শতক" (as entered) */
  totalLandLabel: string;
  /** YYYY-MM-DD for the file name */
  fileDate: string;
}

const NAVY = "#0b1220";
const GOLD = "#dbb671";
const GOLD_DARK = "#a67c2e";
const INK = "#16233f";
const MUTED = "#5b6b84";
const HEAD_FONT = `"Anek Bangla","Hind Siliguri",sans-serif`;
const BODY_FONT = `"Hind Siliguri","Anek Bangla",sans-serif`;

const bnNum = (n: number, digits = 2) =>
  Number(n).toLocaleString("bn-BD", { maximumFractionDigits: digits });
const bnLand = (n: number) => bnNum(n, 3);
const bnTaka = (n: number) => "৳" + Math.round(n).toLocaleString("bn-BD");

export const FARAIZ_DISCLAIMER =
  "সতর্কতা: এটি হানাফি মাজহাব অনুযায়ী সরলীকৃত সাধারণ হিসাব, আইনি পরামর্শ নয়। " +
  "ভাই-বোন, দাদা-দাদি, নাতি-নাতনি (Muslim Family Laws Ordinance 1961, ধারা ৪), " +
  "ওসিয়ত, ঋণ ও দাফন খরচ থাকলে হিসাব বদলাতে পারে। জমির রূপান্তরে ১ কাঠা = ৭২০ বর্গফুট " +
  "ধরা হয়েছে; এলাকাভেদে ভিন্ন হলে দলিল/খতিয়ানের শতাংশই চূড়ান্ত। বণ্টনের আগে আইনজীবীর পরামর্শ নিন।";

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw the full report on a canvas (1240px wide ≈ A4 @150dpi). */
export async function renderFaraizReportCanvas(
  report: FaraizReport,
  meta: FaraizReportMeta,
): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([
      document.fonts.load(`700 44px "Anek Bangla"`),
      document.fonts.load(`600 28px "Hind Siliguri"`),
      document.fonts.load(`400 26px "Hind Siliguri"`),
    ]);
  } catch {
    /* fall back to system Bangla font */
  }

  const W = 1240;
  const PAD = 70;
  const CW = W - PAD * 2; // 1100
  const hasMoney = report.amount > 0;

  // Table columns: label | fraction | % | shotangsho | katha | (money)
  const cols = hasMoney
    ? [300, 120, 130, 200, 160, 190]
    : [340, 140, 150, 240, 230];
  const headers = hasMoney
    ? ["ওয়ারিশ", "অংশ", "শতকরা", "জমি (শতাংশ)", "জমি (কাঠা)", "টাকা"]
    : ["ওয়ারিশ", "অংশ", "শতকরা", "জমি (শতাংশ)", "জমি (কাঠা)"];

  // ---- measure pass (scratch canvas) ----
  const scratch = document.createElement("canvas").getContext("2d")!;
  const summaryText =
    `মৃত ব্যক্তি: ${meta.deceasedLabel}   •   ওয়ারিশ: ${meta.heirsLabel}   •   ` +
    `মোট জমি: ${meta.totalLandLabel} = ${bnLand(report.totalShotangsho)} শতাংশ ` +
    `(${bnLand(report.totalKatha)} কাঠা)` +
    (hasMoney ? `   •   মোট টাকা: ${bnTaka(report.amount)}` : "");
  scratch.font = `500 27px ${BODY_FONT}`;
  const summaryLines = wrapLines(scratch, summaryText, CW - 48);

  scratch.font = `400 25px ${BODY_FONT}`;
  const ruleBlocks = report.rows.map((r) =>
    wrapLines(scratch, `${r.label}: ${r.rule}`, CW - 40),
  );
  const noteLines = report.note ? wrapLines(scratch, report.note, CW - 48) : [];
  const disclaimerLines = wrapLines(scratch, FARAIZ_DISCLAIMER, CW - 48);

  const rowH = report.rows.map((r) => (r.count > 1 ? 92 : 62));
  const summaryH = summaryLines.length * 40 + 36;
  const tableH = 58 + rowH.reduce((a, b) => a + b, 0) + 62;
  const rulesH =
    56 + ruleBlocks.reduce((a, lines) => a + lines.length * 38 + 14, 0);
  const noteH = noteLines.length ? noteLines.length * 38 + 40 : 0;
  const disclaimerH = disclaimerLines.length * 38 + 40;
  const H =
    190 + // header band
    96 + // title + date
    summaryH + 28 +
    tableH + 36 +
    rulesH + 20 +
    (noteH ? noteH + 24 : 0) +
    disclaimerH + 110; // footer

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = Math.ceil(H);
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";

  // Background + header band
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, 190);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 190, W, 6);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 46px ${HEAD_FONT}`;
  ctx.fillText("Shamiul Islam & Associates", PAD, 88);
  ctx.fillStyle = GOLD;
  ctx.font = `600 28px ${BODY_FONT}`;
  ctx.fillText("Adv Shamiul Islam Prince", PAD, 140);
  ctx.textAlign = "right";
  ctx.font = `700 30px ${BODY_FONT}`;
  ctx.fillText("advprince.com", W - PAD, 88);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `400 24px ${BODY_FONT}`;
  ctx.fillText("Room B15, Nahar Complex, Dhaka-1100", W - PAD, 140);
  ctx.textAlign = "left";

  // Title + date
  let y = 190 + 76;
  ctx.fillStyle = INK;
  ctx.font = `800 44px ${HEAD_FONT}`;
  ctx.fillText("ফারায়েজ বণ্টন রিপোর্ট", PAD, y);
  ctx.textAlign = "right";
  ctx.fillStyle = MUTED;
  ctx.font = `500 27px ${BODY_FONT}`;
  ctx.fillText(`তারিখ: ${meta.dateLabel}`, W - PAD, y);
  ctx.textAlign = "left";
  y += 30;

  // Summary box
  ctx.fillStyle = "#f7f5ef";
  roundRect(ctx, PAD, y, CW, summaryH, 16);
  ctx.fill();
  ctx.strokeStyle = "#e8dcc0";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `500 27px ${BODY_FONT}`;
  summaryLines.forEach((line, i) => ctx.fillText(line, PAD + 24, y + 48 + i * 40));
  y += summaryH + 28;

  // Table
  const colX: number[] = [];
  cols.reduce((acc, w, i) => ((colX[i] = acc), acc + w), PAD);
  ctx.fillStyle = NAVY;
  roundRect(ctx, PAD, y, CW, 58, 10);
  ctx.fill();
  ctx.fillRect(PAD, y + 30, CW, 28);
  ctx.fillStyle = GOLD;
  ctx.font = `700 26px ${BODY_FONT}`;
  headers.forEach((h, i) => ctx.fillText(h, colX[i] + 16, y + 39));
  y += 58;

  report.rows.forEach((r, ri) => {
    const h = rowH[ri];
    if (ri % 2 === 1) {
      ctx.fillStyle = "#f4f6fa";
      ctx.fillRect(PAD, y, CW, h);
    }
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD, y + h);
    ctx.lineTo(PAD + CW, y + h);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = `600 27px ${BODY_FONT}`;
    ctx.fillText(r.label, colX[0] + 16, y + 40);
    if (r.count > 1) {
      ctx.fillStyle = MUTED;
      ctx.font = `400 23px ${BODY_FONT}`;
      ctx.fillText(
        `প্রত্যেকে ${bnNum(r.shareEach * 100)}% • ${bnLand(r.landShotangshoEach)} শতাংশ` +
          (hasMoney && r.moneyEach ? ` • ${bnTaka(r.moneyEach)}` : ""),
        colX[0] + 16,
        y + 76,
      );
    }
    ctx.fillStyle = INK;
    ctx.font = `500 27px ${BODY_FONT}`;
    const cells = [
      r.fraction,
      `${bnNum(r.percent)}%`,
      bnLand(r.landShotangsho),
      bnLand(r.landKatha),
      ...(hasMoney ? [bnTaka(r.money || 0)] : []),
    ];
    cells.forEach((c, i) => ctx.fillText(c, colX[i + 1] + 16, y + 40));
    y += h;
  });

  // Totals row
  ctx.fillStyle = "#f3e9d2";
  ctx.fillRect(PAD, y, CW, 62);
  ctx.fillStyle = INK;
  ctx.font = `700 27px ${BODY_FONT}`;
  ctx.fillText("মোট", colX[0] + 16, y + 41);
  const totalCells = [
    report.allocated >= 0.999999 ? "১" : bnNum(report.allocated * 100) + "%",
    `${bnNum(report.allocated * 100)}%`,
    bnLand(report.totalShotangsho * report.allocated),
    bnLand(report.totalKatha * report.allocated),
    ...(hasMoney ? [bnTaka(report.amount * report.allocated)] : []),
  ];
  totalCells.forEach((c, i) => ctx.fillText(c, colX[i + 1] + 16, y + 41));
  y += 62 + 36;

  // Rule explanations
  ctx.fillStyle = INK;
  ctx.font = `800 34px ${HEAD_FONT}`;
  ctx.fillText("অংশের নিয়ম ও ব্যাখ্যা", PAD, y + 34);
  y += 56;
  report.rows.forEach((_r, ri) => {
    ctx.fillStyle = GOLD_DARK;
    ctx.beginPath();
    ctx.arc(PAD + 8, y + 24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = `400 25px ${BODY_FONT}`;
    ruleBlocks[ri].forEach((line, i) =>
      ctx.fillText(line, PAD + 32, y + 32 + i * 38),
    );
    y += ruleBlocks[ri].length * 38 + 14;
  });
  y += 20;

  // Awl / radd note
  if (noteLines.length) {
    ctx.fillStyle = "#fff8e6";
    roundRect(ctx, PAD, y, CW, noteH, 14);
    ctx.fill();
    ctx.strokeStyle = "#ecd9a8";
    ctx.stroke();
    ctx.fillStyle = "#6b5510";
    ctx.font = `500 25px ${BODY_FONT}`;
    noteLines.forEach((line, i) => ctx.fillText(line, PAD + 24, y + 44 + i * 38));
    y += noteH + 24;
  }

  // Disclaimer
  ctx.fillStyle = "#fdf2f2";
  roundRect(ctx, PAD, y, CW, disclaimerH, 14);
  ctx.fill();
  ctx.strokeStyle = "#f0c9c9";
  ctx.stroke();
  ctx.fillStyle = "#7a2e2e";
  ctx.font = `400 25px ${BODY_FONT}`;
  disclaimerLines.forEach((line, i) =>
    ctx.fillText(line, PAD + 24, y + 44 + i * 38),
  );
  y += disclaimerH + 44;

  // Footer
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD + CW, y);
  ctx.stroke();
  ctx.fillStyle = MUTED;
  ctx.font = `500 24px ${BODY_FONT}`;
  ctx.fillText(
    "Shamiul Islam & Associates • advprince.com • এই রিপোর্টটি ফ্রি আইনি টুলস থেকে তৈরি",
    PAD,
    y + 40,
  );

  return canvas;
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadFaraizPng(
  report: FaraizReport,
  meta: FaraizReportMeta,
): Promise<void> {
  const canvas = await renderFaraizReportCanvas(report, meta);
  const blob = await new Promise<Blob | null>((res) =>
    canvas.toBlob(res, "image/png"),
  );
  if (blob) saveBlob(blob, `faraiz-report-${meta.fileDate}.png`);
}

/* ------------------------------------------------------------------ */
/* Minimal PDF writer: A4 pages, each a full-page JPEG (DCTDecode).    */
/* ------------------------------------------------------------------ */

export interface PdfJpegPage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

export function buildPdfFromJpegs(pages: PdfJpegPage[]): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (data: Uint8Array | string) => {
    const b = typeof data === "string" ? enc.encode(data) : data;
    chunks.push(b);
    length += b.length;
  };
  const obj = (id: number, body: () => void) => {
    offsets[id] = length;
    push(`${id} 0 obj\n`);
    body();
    push("\nendobj\n");
  };

  // Object layout: 1 Catalog, 2 Pages, then per page: Page, Content, Image.
  const pageIds = pages.map((_, i) => 3 + i * 3);
  push("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () =>
    push(
      `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    ),
  );
  pages.forEach((p, i) => {
    const pageId = pageIds[i];
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    obj(pageId, () =>
      push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ` +
          `/Resources << /XObject << /Im${i} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`,
      ),
    );
    const content = `q 595 0 0 842 0 0 cm /Im${i} Do Q`;
    obj(contentId, () => {
      push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });
    obj(imageId, () => {
      push(
        `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`,
      );
      push(p.bytes);
      push("\nendstream");
    });
  });

  const xrefAt = length;
  const count = 3 + pages.length * 3;
  let xref = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let id = 1; id < count; id++) {
    xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  push(xref);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`);

  const out = new Uint8Array(length);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

function canvasJpegBytes(canvas: HTMLCanvasElement): Uint8Array {
  const base64 = canvas.toDataURL("image/jpeg", 0.92).split(",")[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function downloadFaraizPdf(
  report: FaraizReport,
  meta: FaraizReportMeta,
): Promise<void> {
  const canvas = await renderFaraizReportCanvas(report, meta);
  const pageH = Math.floor((canvas.width * 842) / 595); // A4 aspect slice
  const pages: PdfJpegPage[] = [];
  for (let top = 0; top < canvas.height; top += pageH) {
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = pageH;
    const sctx = slice.getContext("2d")!;
    sctx.fillStyle = "#ffffff";
    sctx.fillRect(0, 0, slice.width, slice.height);
    sctx.drawImage(canvas, 0, top, canvas.width, pageH, 0, 0, canvas.width, pageH);
    pages.push({
      bytes: canvasJpegBytes(slice),
      width: slice.width,
      height: slice.height,
    });
  }
  const pdf = buildPdfFromJpegs(pages);
  saveBlob(
    new Blob([pdf.buffer as ArrayBuffer], { type: "application/pdf" }),
    `faraiz-report-${meta.fileDate}.pdf`,
  );
}
