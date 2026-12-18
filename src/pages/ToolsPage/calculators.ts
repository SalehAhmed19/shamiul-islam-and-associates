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
 */

/* ------------------------------------------------------------------ */
/* 1) Land measurement — base unit: square feet                        */
/* ------------------------------------------------------------------ */

export type LandUnit = "sqft" | "shotangsho" | "katha" | "bigha" | "acre" | "hectare";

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
export function convertLand(value: number, unit: LandUnit): Record<LandUnit, number> {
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

export function faraizShares(o: FaraizInput): { shares: FaraizShares; note: string } {
  const children = o.sons + o.daughters > 0;
  const fixed: FaraizShares = {};
  if (o.spouse) fixed.spouse = o.deceased === "male" ? (children ? 1 / 8 : 1 / 4) : children ? 1 / 4 : 1 / 2;
  if (o.mother) {
    // ʿUmariyyatān: spouse + father + mother, no children ->
    // mother takes 1/3 of the remainder after the spouse.
    fixed.mother = children ? 1 / 6 : o.spouse && o.father ? (1 - (fixed.spouse || 0)) / 3 : 1 / 3;
  }
  if (o.father && children) fixed.father = 1 / 6;
  if (o.daughters && !o.sons) fixed.daughters = o.daughters === 1 ? 1 / 2 : 2 / 3;

  const sum = Object.values(fixed).reduce((a, b) => a + (b || 0), 0);
  const shares: FaraizShares = { ...fixed };
  let note = "";

  if (sum > 1) {
    // ʿAwl: fixed shares exceed the estate -> scale down proportionally.
    (Object.keys(shares) as (keyof FaraizShares)[]).forEach((k) => {
      shares[k] = (shares[k] || 0) / sum;
    });
    note = "আউল (ʿawl) প্রযোজ্য: নির্দিষ্ট অংশের যোগফল ১-এর বেশি হওয়ায় আনুপাতিকভাবে কমানো হয়েছে।";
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
