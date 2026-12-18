/**
 * faraizReport.ts — professional Faraiz report rendering + downloads.
 * Simple document style: white page, minimal firm letterhead, plain table,
 * pie chart, calculation steps, disclaimer and signature line.
 * No new dependencies, works offline:
 *  - PNG: drawn on a <canvas> (Bangla via page fonts), saved via toBlob().
 *  - PDF: canvas sliced into A4 pages, JPEG (DCTDecode) embedded by hand.
 */
import type { FaraizReport } from "./calculators";

export interface FaraizReportMeta {
  dateLabel: string;
  deceasedLabel: string;
  heirsLabel: string;
  totalLandLabel: string;
  fileDate: string;
}

const INK = "#1f2937";
const MUTED = "#6b7280";
const GOLD_DARK = "#a67c2e";
const LINE = "#d9d2c0";
const HEAD_FONT = `"Anek Bangla","Hind Siliguri",sans-serif`;
const BODY_FONT = `"Hind Siliguri","Anek Bangla",sans-serif`;
export const PIE_COLORS = [
  "#0b1220", "#c49a4a", "#2e5e4e", "#7a4a2b", "#40598a", "#8a4058",
  "#5b7a3a", "#6b4a8a", "#2b7a7a", "#a65a2e", "#4a4a6b", "#7a7a2b",
  "#8a2b2b", "#2b5a8a", "#5a8a2b", "#8a6b2b",
];

const bnNum = (n: number, digits = 2) =>
  Number(n).toLocaleString("bn-BD", { maximumFractionDigits: digits });
const bnLand = (n: number) => bnNum(n, 3);
const bnTaka = (n: number) => "৳" + Math.round(n).toLocaleString("bn-BD");

export const FARAIZ_DISCLAIMER =
  "সতর্কতা: এটি হানাফি মাজহাব অনুযায়ী সাধারণ হিসাব, আইনি পরামর্শ বা ফতোয়া নয়। " +
  "সম্পত্তি থেকে প্রথমে দাফন খরচ, ঋণ (অপরিশোধিত দেনমোহরসহ) ও বৈধ ওসিয়ত (সর্বোচ্চ এক-তৃতীয়াংশ) " +
  "বাদ দিয়ে বাকিটা বণ্টন করতে হবে। মৃত সন্তানের শাখার হিসাব Muslim Family Laws Ordinance 1961-এর " +
  "৪ ধারা অনুযায়ী করা হয়েছে। এই তালিকার বাইরের আত্মীয় (চাচা, যিল আরহাম ইত্যাদি), ওয়ারিশ সনদে " +
  "ভিন্ন তথ্য বা পারিবারিক বিরোধ থাকলে হিসাব বদলাতে পারে। জমির রূপান্তরে ১ কাঠা = ৭২০ বর্গফুট " +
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
    } else line = test;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

/** Draw the full report on a canvas (1240px wide ≈ A4 @150dpi). */
export async function renderFaraizReportCanvas(
  report: FaraizReport,
  meta: FaraizReportMeta,
): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([
      document.fonts.load(`700 40px "Anek Bangla"`),
      document.fonts.load(`600 26px "Hind Siliguri"`),
      document.fonts.load(`400 24px "Hind Siliguri"`),
    ]);
  } catch {
    /* fall back to system Bangla font */
  }

  const W = 1240;
  const PAD = 80;
  const CW = W - PAD * 2;
  const hasLand = report.totalShotangsho > 0;
  const hasGold = report.totalGoldVori > 0;
  const hasSilver = report.totalSilverVori > 0;
  const hasMoney = report.amount > 0;

  interface Col { head: string; w: number; cell: (r: FaraizReport["rows"][number]) => string; total: string }
  const cols: Col[] = [
    { head: "ওয়ারিশ", w: 0, cell: (r) => r.label, total: "মোট" },
    { head: "অংশ", w: 95, cell: (r) => r.fraction, total: report.allocated >= 0.999999 ? "১" : "—" },
    { head: "শতকরা", w: 105, cell: (r) => `${bnNum(r.percent)}%`, total: `${bnNum(report.allocated * 100)}%` },
  ];
  if (hasLand)
    cols.push({
      head: "জমি (শতাংশ)", w: 165,
      cell: (r) => bnLand(r.landShotangsho),
      total: bnLand(report.totalShotangsho * report.allocated),
    });
  if (hasGold)
    cols.push({
      head: "সোনা (ভরি)", w: 130,
      cell: (r) => bnLand(r.goldVori),
      total: bnLand(report.totalGoldVori * report.allocated),
    });
  if (hasSilver)
    cols.push({
      head: "রুপা (ভরি)", w: 130,
      cell: (r) => bnLand(r.silverVori),
      total: bnLand(report.totalSilverVori * report.allocated),
    });
  if (hasMoney)
    cols.push({
      head: "টাকা", w: 165,
      cell: (r) => bnTaka(r.money || 0),
      total: bnTaka(report.amount * report.allocated),
    });
  cols[0].w = CW - cols.slice(1).reduce((a, c) => a + c.w, 0);

  const scratch = document.createElement("canvas").getContext("2d")!;
  const assetParts: string[] = [];
  if (hasLand)
    assetParts.push(`জমি ${meta.totalLandLabel} = ${bnLand(report.totalShotangsho)} শতাংশ (${bnLand(report.totalKatha)} কাঠা)`);
  if (hasGold) assetParts.push(`সোনা ${bnLand(report.totalGoldVori)} ভরি`);
  if (hasSilver) assetParts.push(`রুপা ${bnLand(report.totalSilverVori)} ভরি`);
  if (hasMoney) assetParts.push(`টাকা ${bnTaka(report.amount)}`);
  const summaryText =
    `মৃত ব্যক্তি: ${meta.deceasedLabel}  •  ওয়ারিশ: ${meta.heirsLabel}` +
    (assetParts.length ? `  •  মোট সম্পত্তি: ${assetParts.join(", ")}` : "");
  scratch.font = `400 25px ${BODY_FONT}`;
  const summaryLines = wrapLines(scratch, summaryText, CW);
  const stepBlocks = report.steps.map((s, i) =>
    wrapLines(scratch, `${i + 1}. ${s}`, CW - 8),
  );
  const ruleBlocks = report.rows.map((r) =>
    wrapLines(scratch, `${r.label}: ${r.rule}`, CW - 8),
  );
  const disclaimerLines = wrapLines(scratch, FARAIZ_DISCLAIMER, CW);

  const rowH = report.rows.map((r) => (r.count > 1 || r.detail ? 92 : hasLand ? 80 : 54));
  const pieH = 330;
  const H =
    150 + // letterhead
    84 + // title/date
    summaryLines.length * 38 + 30 +
    52 + rowH.reduce((a, b) => a + b, 0) + 56 + 34 + // table
    pieH + 30 +
    48 + stepBlocks.reduce((a, l) => a + l.length * 36 + 10, 0) + 18 +
    48 + ruleBlocks.reduce((a, l) => a + l.length * 36 + 10, 0) + 18 +
    disclaimerLines.length * 36 + 36 +
    170; // signature + footer

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = Math.ceil(H);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Minimal letterhead
  ctx.fillStyle = INK;
  ctx.font = `700 38px ${HEAD_FONT}`;
  ctx.fillText("Shamiul Islam & Associates", PAD, 72);
  ctx.font = `400 24px ${BODY_FONT}`;
  ctx.fillStyle = MUTED;
  ctx.fillText("Adv Shamiul Islam Prince  •  advprince.com", PAD, 112);
  ctx.textAlign = "right";
  ctx.fillText("Room B15, Nahar Complex,", W - PAD, 72);
  ctx.fillText("25/1 Court House Street, Dhaka-1100", W - PAD, 112);
  ctx.textAlign = "left";
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(PAD, 136);
  ctx.lineTo(PAD + CW, 136);
  ctx.stroke();

  let y = 136 + 64;
  ctx.fillStyle = INK;
  ctx.font = `700 40px ${HEAD_FONT}`;
  ctx.fillText("ফারায়েজ বণ্টন রিপোর্ট", PAD, y);
  ctx.textAlign = "right";
  ctx.font = `400 25px ${BODY_FONT}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(`তারিখ: ${meta.dateLabel}`, W - PAD, y);
  ctx.textAlign = "left";
  y += 22;
  ctx.font = `400 25px ${BODY_FONT}`;
  ctx.fillStyle = INK;
  summaryLines.forEach((line, i) => ctx.fillText(line, PAD, y + 36 + i * 38));
  y += summaryLines.length * 38 + 30;

  // Table — plain document style
  const colX: number[] = [];
  cols.reduce((acc, c, i) => ((colX[i] = acc), acc + c.w), PAD);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD + CW, y);
  ctx.stroke();
  ctx.font = `600 24px ${BODY_FONT}`;
  cols.forEach((c, i) => ctx.fillText(c.head, colX[i] + 10, y + 36));
  y += 52;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD + CW, y);
  ctx.stroke();

  report.rows.forEach((r, ri) => {
    const h = rowH[ri];
    ctx.fillStyle = INK;
    ctx.font = `600 25px ${BODY_FONT}`;
    const labelLines = wrapLines(ctx, r.label, cols[0].w - 20);
    labelLines.slice(0, 2).forEach((line, i) =>
      ctx.fillText(line, colX[0] + 10, y + 36 + i * 32),
    );
    if (r.detail) {
      ctx.fillStyle = MUTED;
      ctx.font = `400 21px ${BODY_FONT}`;
      wrapLines(ctx, r.detail, cols[0].w - 20)
        .slice(0, 2)
        .forEach((line, i) => ctx.fillText(line, colX[0] + 10, y + 68 + i * 28));
    } else if (r.count > 1) {
      ctx.fillStyle = MUTED;
      ctx.font = `400 22px ${BODY_FONT}`;
      ctx.fillText(
        `প্রত্যেকে ${bnNum(r.shareEach * 100)}%` +
          (hasLand ? ` • ${bnLand(r.landShotangshoEach)} শতাংশ` : "") +
          (hasGold ? ` • ${bnLand(r.goldVoriEach)} ভরি সোনা` : "") +
          (hasSilver ? ` • ${bnLand(r.silverVoriEach)} ভরি রুপা` : "") +
          (hasMoney && r.moneyEach ? ` • ${bnTaka(r.moneyEach)}` : ""),
        colX[0] + 10, y + 72,
      );
    }
    ctx.fillStyle = INK;
    ctx.font = `400 25px ${BODY_FONT}`;
    cols.slice(1).forEach((c, i) => ctx.fillText(c.cell(r), colX[i + 1] + 10, y + 36));
    if (hasLand && labelLines.length < 2 && !r.detail && r.count <= 1) {
      ctx.fillStyle = MUTED;
      ctx.font = `400 21px ${BODY_FONT}`;
      const landCol = cols.findIndex((c) => c.head.startsWith("জমি"));
      if (landCol > 0)
        ctx.fillText(`(${bnLand(r.landKatha)} কাঠা)`, colX[landCol] + 10, y + 66);
    }
    y += h;
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.moveTo(PAD, y);
    ctx.lineTo(PAD + CW, y);
    ctx.stroke();
  });

  ctx.font = `700 25px ${BODY_FONT}`;
  ctx.fillStyle = INK;
  cols.forEach((c, i) => ctx.fillText(c.total, colX[i] + 10, y + 38));
  y += 56;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD + CW, y);
  ctx.stroke();
  y += 34;

  // Pie chart + legend
  const cx = PAD + 170;
  const cy = y + pieH / 2;
  const radius = 145;
  let angle = -Math.PI / 2;
  report.rows.forEach((r, i) => {
    const sweep = r.share * Math.PI * 2;
    ctx.fillStyle = PIE_COLORS[i % PIE_COLORS.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    angle += sweep;
  });
  ctx.font = `400 24px ${BODY_FONT}`;
  const legendX = PAD + 360;
  const perCol = Math.ceil(report.rows.length / 2);
  report.rows.forEach((r, i) => {
    const lx = legendX + Math.floor(i / perCol) * 360;
    const ly = y + 34 + (i % perCol) * 40;
    ctx.fillStyle = PIE_COLORS[i % PIE_COLORS.length];
    ctx.fillRect(lx, ly - 18, 20, 20);
    ctx.fillStyle = INK;
    const text = `${r.label.split(":")[0]} — ${bnNum(r.percent)}%`;
    ctx.fillText(text.length > 34 ? text.slice(0, 34) + "…" : text, lx + 30, ly);
  });
  y += pieH + 30;

  const section = (title: string, blocks: string[][]) => {
    ctx.fillStyle = INK;
    ctx.font = `700 30px ${HEAD_FONT}`;
    ctx.fillText(title, PAD, y + 30);
    y += 48;
    ctx.font = `400 24px ${BODY_FONT}`;
    for (const lines of blocks) {
      lines.forEach((line, i) => ctx.fillText(line, PAD + 4, y + 28 + i * 36));
      y += lines.length * 36 + 10;
    }
    y += 18;
  };
  section("হিসাবের ধাপ", stepBlocks);
  section("অংশের নিয়ম ও ব্যাখ্যা", ruleBlocks);

  ctx.font = `400 23px ${BODY_FONT}`;
  ctx.fillStyle = "#7a2e2e";
  disclaimerLines.forEach((line, i) => ctx.fillText(line, PAD, y + 28 + i * 36));
  y += disclaimerLines.length * 36 + 56;

  // Signature line
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(W - PAD - 340, y + 40);
  ctx.lineTo(W - PAD, y + 40);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `600 25px ${BODY_FONT}`;
  ctx.textAlign = "right";
  ctx.fillText("Adv Shamiul Islam Prince", W - PAD, y + 78);
  ctx.font = `400 23px ${BODY_FONT}`;
  ctx.fillStyle = MUTED;
  ctx.fillText("Shamiul Islam & Associates", W - PAD, y + 112);
  ctx.textAlign = "left";
  ctx.font = `400 22px ${BODY_FONT}`;
  ctx.fillText("advprince.com-এর ফ্রি আইনি টুলস থেকে তৈরি", PAD, y + 112);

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
