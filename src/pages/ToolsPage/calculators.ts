/**
 * calculators.ts — pure logic for the Tools Hub (/tools).
 * Ported 1:1 from the approved demo (law-firm-site/tools-hub-demo).
 * No React, no imports: unit-testable in plain Node.
 *
 * 1) Land measurement (BD): 1 katha = 720 sqft, 1 bigha = 20 katha
 *    = 14,400 sqft ≈ 33.06 shotangsho, 1 acre = 100 shotangsho
 *    = 43,560 sqft, 1 shotangsho = 435.6 sqft, 1 hectare = 2.471 acre.
 * 2) Faraiz (Hanafi, simplified): spouse / sons / daughters / father /
 *    mother, with ʿawl and radd. General information only — siblings,
 *    grandparents and grandchildren (MFLO 1961 s.4) can change shares.
 * 3) NI Act 1881 ss.138/141 cheque-dishonour deadlines.
 * 4) Muslim marriage registration fee (Rules 2009, Dec 2022 amendment):
 *    ৳14 per ৳1,000 up to ৳5 lakh, then ৳100 per extra lakh, min ৳200.
 *    Itemised total adds kazi travel (৳25/km) + miscellaneous ৳50.
 *    Divorce registration: ৳1,000 + miscellaneous ৳200 + travel
 *    (৳25/km, min ৳50); certified copy ৳500 extra (not in total).
 *    Travel/miscellaneous figures must be verified with the kazi office.
 */

/* ------------------------------------------------------------------ */
/* 1) Land measurement — base unit: square feet                        */
/* ------------------------------------------------------------------ */

export type LandUnit =
  | "sqft"
  | "shotangsho"
  | "katha"
  | "bigha"
  | "acre"
  | "hectare";

export const LAND_UNITS: Record<LandUnit, { label: string; sqft: number }> = {
  sqft: { label: "বর্গফুট", sqft: 1 },
  shotangsho: { label: "শতাংশ / শতক", sqft: 435.6 },
  katha: { label: "কাঠা", sqft: 720 },
  bigha: { label: "বিঘা", sqft: 14400 },
  acre: { label: "একর", sqft: 43560 },
  hectare: { label: "হেক্টর", sqft: 107639.104 },
};

export const LAND_UNIT_ORDER: LandUnit[] = [
  "shotangsho",
  "katha",
  "bigha",
  "acre",
  "hectare",
  "sqft",
];

/** Convert `value` in `unit` to every unit. Returns unit -> amount. */
export function convertLand(
  value: number,
  unit: LandUnit,
): Record<LandUnit, number> {
  const sqft = (Number.isFinite(value) ? value : 0) * LAND_UNITS[unit].sqft;
  const out = {} as Record<LandUnit, number>;
  (Object.keys(LAND_UNITS) as LandUnit[]).forEach((u) => {
    out[u] = sqft / LAND_UNITS[u].sqft;
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* 2) Faraiz (Hanafi, simplified)                                      */
/* ------------------------------------------------------------------ */

export interface FaraizInput {
  deceased: "male" | "female";
  spouse: boolean;
  sons: number;
  daughters: number;
  father: boolean;
  mother: boolean;
}

export interface FaraizShares {
  spouse?: number;
  father?: number;
  mother?: number;
  /** total for all daughters (only when there is no son) */
  daughters?: number;
  /** per-son share (only when there is at least one son) */
  sonEach?: number;
  /** per-daughter share (only when there is at least one son) */
  daughterEach?: number;
  /** residue with no eligible heir in this simplified model */
  unallocated?: number;
}

export function faraizShares(o: FaraizInput): {
  shares: FaraizShares;
  note: string;
} {
  const children = o.sons + o.daughters > 0;
  const fixed: FaraizShares = {};
  if (o.spouse)
    fixed.spouse =
      o.deceased === "male"
        ? children
          ? 1 / 8
          : 1 / 4
        : children
          ? 1 / 4
          : 1 / 2;
  if (o.mother) {
    // ʿUmariyyatān: spouse + father + mother, no children ->
    // mother takes 1/3 of the remainder after the spouse.
    fixed.mother = children
      ? 1 / 6
      : o.spouse && o.father
        ? (1 - (fixed.spouse || 0)) / 3
        : 1 / 3;
  }
  if (o.father && children) fixed.father = 1 / 6;
  if (o.daughters && !o.sons)
    fixed.daughters = o.daughters === 1 ? 1 / 2 : 2 / 3;

  const sum = Object.values(fixed).reduce((a, b) => a + (b || 0), 0);
  const shares: FaraizShares = { ...fixed };
  let note = "";

  if (sum > 1) {
    // ʿAwl: fixed shares exceed the estate -> scale down proportionally.
    (Object.keys(shares) as (keyof FaraizShares)[]).forEach((k) => {
      shares[k] = (shares[k] || 0) / sum;
    });
    note =
      "আউল (ʿawl) প্রযোজ্য: নির্দিষ্ট অংশের যোগফল ১-এর বেশি হওয়ায় আনুপাতিকভাবে কমানো হয়েছে।";
  } else {
    const rem = 1 - sum;
    if (o.sons) {
      const unit = rem / (2 * o.sons + o.daughters);
      shares.sonEach = 2 * unit;
      shares.daughterEach = unit;
    } else if (o.father) {
      shares.father = (shares.father || 0) + rem;
    } else if (rem > 0) {
      // Radd: residue returns to fixed-share heirs other than the spouse.
      const nonSpouse = (Object.keys(fixed) as (keyof FaraizShares)[]).filter(
        (k) => k !== "spouse",
      );
      if (nonSpouse.length) {
        const base = nonSpouse.reduce((a, k) => a + (fixed[k] || 0), 0);
        nonSpouse.forEach((k) => {
          shares[k] = (shares[k] || 0) + (rem * (fixed[k] || 0)) / base;
        });
        note =
          "রাদ্দ (radd) প্রযোজ্য: অবশিষ্ট অংশ স্বামী/স্ত্রী ছাড়া অন্য নির্দিষ্ট অংশীদারদের মধ্যে আনুপাতিকভাবে ফেরত দেওয়া হয়েছে।";
      } else {
        shares.unallocated = rem;
        note =
          "অবশিষ্ট অংশের জন্য অন্য ওয়ারিশ/বাইতুল মালের বিধান প্রযোজ্য হতে পারে — আইনজীবীর পরামর্শ নিন।";
      }
    }
  }
  return { shares, note };
}

/** Land amount -> shotangsho (1 katha = 720 sqft, 1 bigha = 14,400 sqft). */
export type FaraizLandUnit = "shotangsho" | "katha" | "bigha" | "acre";

export const LAND_TO_SHOTANGSHO: Record<FaraizLandUnit, number> = {
  shotangsho: 1,
  katha: 720 / 435.6,
  bigha: 14400 / 435.6,
  acre: 100,
};

export function shotangshoToKatha(shotangsho: number): number {
  return (shotangsho * 435.6) / 720;
}

/* ------------------------------------------------------------------ */
/* 3) NI Act cheque-dishonour deadlines                                */
/* ------------------------------------------------------------------ */

export interface NiDeadlines {
  /** cheque must be presented within 6 months of cheque date */
  presentBy: Date;
  /** legal notice within 30 days of learning of dishonour */
  noticeBy: Date;
  /** payment within 30 days of notice receipt (if receipt date given) */
  payBy?: Date;
  /** case within 1 calendar month after cause of action arises */
  fileBy?: Date;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function addMonths(d: Date, n: number): Date {
  const x = new Date(d);
  x.setMonth(x.getMonth() + n);
  return x;
}

export function niDeadlines(
  chequeDate: Date,
  dishonourKnownDate: Date,
  noticeReceiptDate?: Date | null,
): NiDeadlines {
  const out: NiDeadlines = {
    presentBy: addMonths(chequeDate, 6),
    noticeBy: addDays(dishonourKnownDate, 30),
  };
  if (noticeReceiptDate) {
    out.payBy = addDays(noticeReceiptDate, 30);
    // Cause of action arises the day after the payment window ends;
    // complaint within 1 month of that date (s.141).
    out.fileBy = addMonths(addDays(out.payBy, 1), 1);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 4) Muslim marriage registration fee                                 */
/* ------------------------------------------------------------------ */

export function marriageFee(denmohor: number): number {
  const d = Number.isFinite(denmohor) ? denmohor : 0;
  if (d <= 0) return 0;
  let fee = Math.ceil(Math.min(d, 500000) / 1000) * 14;
  if (d > 500000) fee += Math.ceil((d - 500000) / 100000) * 100;
  return Math.max(200, fee);
}

export function marriageFeeBreakdown(denmohor: number): {
  total: number;
  firstPart: number;
  extraPart: number;
} {
  const d = Number.isFinite(denmohor) ? Math.max(0, denmohor) : 0;
  const firstPart = Math.ceil(Math.min(d, 500000) / 1000) * 14;
  const extraPart = d > 500000 ? Math.ceil((d - 500000) / 100000) * 100 : 0;
  return { total: marriageFee(d), firstPart, extraPart };
}

/** Kazi travel charge per kilometre (verify with the kazi office). */
export const KAZI_TRAVEL_PER_KM = 25;
export const MARRIAGE_MISC_FEE = 50;
export const DIVORCE_REGISTRATION_FEE = 1000;
export const DIVORCE_MISC_FEE = 200;
export const DIVORCE_TRAVEL_MIN = 50;
export const CERTIFIED_COPY_FEE = 500;

const cleanKm = (km: number) => (Number.isFinite(km) ? Math.max(0, km) : 0);

/** Itemised marriage cost: registration + travel + miscellaneous. */
export function marriageCost(
  denmohor: number,
  distanceKm: number,
): {
  registrationFee: number;
  firstPart: number;
  extraPart: number;
  travelFee: number;
  miscFee: number;
  total: number;
} {
  const fee = marriageFeeBreakdown(denmohor);
  const travelFee = Math.round(cleanKm(distanceKm) * KAZI_TRAVEL_PER_KM);
  const miscFee = fee.total > 0 ? MARRIAGE_MISC_FEE : 0;
  return {
    registrationFee: fee.total,
    firstPart: fee.firstPart,
    extraPart: fee.extraPart,
    travelFee,
    miscFee,
    total: fee.total + travelFee + miscFee,
  };
}

/**
 * Itemised divorce registration cost: ৳1,000 registration +
 * ৳200 miscellaneous + travel (৳25/km, minimum ৳50).
 * Certified copy (৳500) is extra and NOT included in the total.
 */
export function divorceCost(distanceKm: number): {
  registrationFee: number;
  travelFee: number;
  miscFee: number;
  certifiedCopyFee: number;
  total: number;
} {
  const travelFee = Math.max(
    DIVORCE_TRAVEL_MIN,
    Math.round(cleanKm(distanceKm) * KAZI_TRAVEL_PER_KM),
  );
  return {
    registrationFee: DIVORCE_REGISTRATION_FEE,
    travelFee,
    miscFee: DIVORCE_MISC_FEE,
    certifiedCopyFee: CERTIFIED_COPY_FEE,
    total: DIVORCE_REGISTRATION_FEE + travelFee + DIVORCE_MISC_FEE,
  };
}

/* ------------------------------------------------------------------ */
/* 2b) Faraiz detailed report rows                                     */
/* ------------------------------------------------------------------ */

export interface FaraizReportRow {
  label: string;
  count: number;
  /** total share for this heir group (0..1) */
  share: number;
  /** share per person (== share when count is 1) */
  shareEach: number;
  /** group share as a simple fraction, Bangla digits, e.g. "১৩/২৪" */
  fraction: string;
  percent: number;
  landShotangsho: number;
  landKatha: number;
  landShotangshoEach: number;
  money?: number;
  moneyEach?: number;
  /** why this heir gets this share (fixed Qur'anic / residuary / adjusted) */
  rule: string;
}

export interface FaraizReport {
  rows: FaraizReportRow[];
  note: string;
  totalShotangsho: number;
  totalKatha: number;
  amount: number;
  /** sum of group shares; 1 unless part is unallocated in this model */
  allocated: number;
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Best rational approximation (continued fractions), Bangla digits. */
export function shareFraction(share: number, maxDenominator = 10000): string {
  if (!Number.isFinite(share) || share <= 0) return "০";
  if (share >= 1) return "১";
  let [h1, h2, k1, k2] = [1, 0, 0, 1];
  let x = share;
  for (let i = 0; i < 64; i++) {
    const a = Math.floor(x);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDenominator) break;
    [h1, h2, k1, k2] = [h, h1, k, k1];
    if (Math.abs(share - h1 / k1) < 1e-12) break;
    const frac = x - a;
    if (frac < 1e-12) break;
    x = 1 / frac;
  }
  return k1 === 1 ? toBnDigits(h1) : `${toBnDigits(h1)}/${toBnDigits(k1)}`;
}

const FIXED = "কুরআন-নির্ধারিত নির্দিষ্ট অংশ (ফারয)";
const RESIDUARY =
  "অবশিষ্টাংশী (আসাবা) হিসেবে নির্দিষ্ট অংশ বণ্টনের পর অবশিষ্ট অংশ";

/**
 * Detailed faraiz report: one row per heir group with fraction, percent,
 * land (shotangsho/katha), money and the rule behind the share.
 * `totalShotangsho` is the estate land already converted to shotangsho;
 * `amount` is the optional estate money (0 = omit money column).
 */
export function faraizReport(
  o: FaraizInput,
  totalShotangsho: number,
  amount = 0,
): FaraizReport {
  const { shares, note } = faraizShares(o);
  const children = o.sons + o.daughters > 0;
  const aul = note.includes("আউল");
  const radd = note.includes("রাদ্দ");
  const land = Number.isFinite(totalShotangsho)
    ? Math.max(0, totalShotangsho)
    : 0;
  const money = Number.isFinite(amount) ? Math.max(0, amount) : 0;

  const adjust = (base: string, isSpouse = false) =>
    aul
      ? `${base}; আউলের কারণে আনুপাতিকভাবে কমেছে`
      : radd && !isSpouse
        ? `${base}; রাদ্দে অবশিষ্ট অংশ থেকে আনুপাতিকভাবে বেড়েছে`
        : base;

  const rows: FaraizReportRow[] = [];
  const push = (
    label: string,
    count: number,
    share: number | undefined,
    rule: string,
  ) => {
    if (!share || share <= 0) return;
    const each = share / Math.max(1, count);
    rows.push({
      label,
      count,
      share,
      shareEach: each,
      fraction: shareFraction(share),
      percent: share * 100,
      landShotangsho: land * share,
      landKatha: shotangshoToKatha(land * share),
      landShotangshoEach: land * each,
      money: money > 0 ? money * share : undefined,
      moneyEach: money > 0 ? money * each : undefined,
      rule,
    });
  };

  if (o.spouse) {
    const wife = o.deceased === "male";
    const base = wife
      ? children
        ? "সন্তান থাকায় স্ত্রীর নির্দিষ্ট অংশ ১/৮"
        : "সন্তান না থাকায় স্ত্রীর নির্দিষ্ট অংশ ১/৪"
      : children
        ? "সন্তান থাকায় স্বামীর নির্দিষ্ট অংশ ১/৪"
        : "সন্তান না থাকায় স্বামীর নির্দিষ্ট অংশ ১/২";
    push(
      wife ? "স্ত্রী" : "স্বামী",
      1,
      shares.spouse,
      adjust(`${FIXED}: ${base}`, true),
    );
  }
  if (o.father) {
    const rule = o.sons
      ? `${FIXED}: ছেলে থাকায় পিতার নির্দিষ্ট অংশ ১/৬`
      : o.daughters
        ? `${FIXED} ১/৬ + ${RESIDUARY} (ছেলে না থাকায় পিতা অবশিষ্টও পান)`
        : `${RESIDUARY}: সন্তান না থাকায় পিতা অবশিষ্ট পুরোটা পান`;
    push("পিতা", 1, shares.father, adjust(rule));
  }
  if (o.mother) {
    const base = children
      ? "সন্তান থাকায় মাতার নির্দিষ্ট অংশ ১/৬"
      : o.spouse && o.father
        ? "উমারিয়্যাতান: স্বামী/স্ত্রীর অংশের পর অবশিষ্টের ১/৩"
        : "সন্তান না থাকায় মাতার নির্দিষ্ট অংশ ১/৩";
    push("মাতা", 1, shares.mother, adjust(`${FIXED}: ${base}`));
  }
  if (o.sons) {
    const rule = `${RESIDUARY}; ছেলে ও মেয়ের মধ্যে ২:১ অনুপাতে (ছেলে মেয়ের দ্বিগুণ)`;
    push(
      `ছেলে × ${toBnDigits(o.sons)}`,
      o.sons,
      (shares.sonEach || 0) * o.sons,
      rule,
    );
    if (o.daughters) {
      push(
        `মেয়ে × ${toBnDigits(o.daughters)}`,
        o.daughters,
        (shares.daughterEach || 0) * o.daughters,
        `${RESIDUARY}; ভাইয়ের সঙ্গে ২:১ অনুপাতে (মেয়ে ছেলের অর্ধেক)`,
      );
    }
  } else if (o.daughters) {
    const base =
      o.daughters === 1
        ? "ছেলে না থাকায় একমাত্র মেয়ের নির্দিষ্ট অংশ ১/২"
        : "ছেলে না থাকায় দুই বা ততোধিক মেয়ের মোট নির্দিষ্ট অংশ ২/৩";
    push(
      `মেয়ে × ${toBnDigits(o.daughters)}`,
      o.daughters,
      shares.daughters,
      adjust(`${FIXED}: ${base}`),
    );
  }
  push(
    "অবণ্টিত অবশিষ্ট",
    1,
    shares.unallocated,
    "এই সরলীকৃত হিসাবে এই অংশের ওয়ারিশ নেই — অন্য ওয়ারিশ/বাইতুল মালের বিধান প্রযোজ্য হতে পারে",
  );

  return {
    rows,
    note,
    totalShotangsho: land,
    totalKatha: shotangshoToKatha(land),
    amount: money,
    allocated: rows.reduce((a, r) => a + r.share, 0),
  };
}

/* ------------------------------------------------------------------ */
/* 1b) Land area by shape (measurements in feet or metres)             */
/* ------------------------------------------------------------------ */

export type ShapeId =
  | "rectangle"
  | "triangleBase"
  | "triangleSides"
  | "quadrilateral"
  | "trapezoid"
  | "circle";

export type LengthUnit = "ft" | "m";

/** 1 metre = 3.28084 feet (exact: 1 ft = 0.3048 m) */
export const FEET_PER_METRE = 1 / 0.3048;

export interface ShapeDef {
  id: ShapeId;
  label: string;
  fields: string[];
  formula: string;
}

export const SHAPES: ShapeDef[] = [
  {
    id: "rectangle",
    label: "আয়তক্ষেত্র",
    fields: ["দৈর্ঘ্য", "প্রস্থ"],
    formula: "ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ",
  },
  {
    id: "triangleBase",
    label: "ত্রিভুজ (ভূমি × উচ্চতা)",
    fields: ["ভূমি", "উচ্চতা"],
    formula: "ক্ষেত্রফল = ½ × ভূমি × উচ্চতা",
  },
  {
    id: "triangleSides",
    label: "ত্রিভুজ (৩ বাহু)",
    fields: ["বাহু ক", "বাহু খ", "বাহু গ"],
    formula: "হেরনের সূত্র: s = (ক+খ+গ)/2, ক্ষেত্রফল = √[s(s−ক)(s−খ)(s−গ)]",
  },
  {
    id: "quadrilateral",
    label: "চতুর্ভুজ (অনিয়মিত)",
    fields: ["বাহু কখ", "বাহু খগ", "বাহু গঘ", "বাহু ঘক", "কর্ণ কগ"],
    formula:
      "কর্ণ দিয়ে দুটি ত্রিভুজে ভাগ করে হেরনের সূত্র: ত্রিভুজ (কখ, খগ, কগ) + ত্রিভুজ (গঘ, ঘক, কগ)",
  },
  {
    id: "trapezoid",
    label: "ট্রাপিজিয়াম",
    fields: ["সমান্তরাল বাহু ১", "সমান্তরাল বাহু ২", "উচ্চতা"],
    formula: "ক্ষেত্রফল = ½ × (সমান্তরাল বাহু দুটির যোগফল) × উচ্চতা",
  },
  {
    id: "circle",
    label: "বৃত্ত",
    fields: ["ব্যাসার্ধ"],
    formula: "ক্ষেত্রফল = π × ব্যাসার্ধ²",
  },
];

/** Heron area; NaN when the three sides cannot form a triangle. */
export function heronArea(a: number, b: number, c: number): number {
  if (!(a > 0 && b > 0 && c > 0)) return NaN;
  if (a + b <= c || b + c <= a || a + c <= b) return NaN;
  const s = (a + b + c) / 2;
  return Math.sqrt(s * (s - a) * (s - b) * (s - c));
}

export interface ShapeArea {
  sqft: number;
  shotangsho: number;
  katha: number;
  bigha: number;
  acre: number;
}

/**
 * Area of a plot by shape. `dims` are the measurements in `unit`
 * (feet or metres), in the order of SHAPES[].fields.
 * Returns null for missing/non-positive measurements or sides that
 * cannot form the required triangle(s).
 */
export function shapeArea(
  shape: ShapeId,
  dims: number[],
  unit: LengthUnit = "ft",
): ShapeArea | null {
  const f = unit === "m" ? FEET_PER_METRE : 1;
  const d = dims.map((v) => (Number.isFinite(v) ? v * f : NaN));
  if (d.some((v) => !(v > 0))) return null;
  let sqft: number;
  switch (shape) {
    case "rectangle":
      sqft = d[0] * d[1];
      break;
    case "triangleBase":
      sqft = 0.5 * d[0] * d[1];
      break;
    case "triangleSides":
      sqft = heronArea(d[0], d[1], d[2]);
      break;
    case "quadrilateral":
      sqft = heronArea(d[0], d[1], d[4]) + heronArea(d[2], d[3], d[4]);
      break;
    case "trapezoid":
      sqft = 0.5 * (d[0] + d[1]) * d[2];
      break;
    case "circle":
      sqft = Math.PI * d[0] * d[0];
      break;
  }
  if (!Number.isFinite(sqft) || sqft <= 0) return null;
  const all = convertLand(sqft, "sqft");
  return {
    sqft,
    shotangsho: all.shotangsho,
    katha: all.katha,
    bigha: all.bigha,
    acre: all.acre,
  };
}
