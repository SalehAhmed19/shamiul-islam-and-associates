/**
 * calculators.ts — pure logic for the Tools Hub (/tools).
 * Ported 1:1 from the approved demo (law-firm-site/tools-hub-demo).
 * No React, no imports: unit-testable in plain Node.
 *
 * 1) Land measurement (BD): 1 katha = 720 sqft, 1 bigha = 20 katha
 *    = 14,400 sqft ≈ 33.06 shotangsho, 1 acre = 100 shotangsho
 *    = 43,560 sqft, 1 shotangsho = 435.6 sqft, 1 hectare = 2.471 acre.
 * 2) Faraiz (Hanafi): spouse, children, parents, grandparents, full/
 *    paternal/maternal siblings, MFLO 1961 s.4 branches; hajb, asaba,
 *    awl, radd; assets land/gold/silver/money. General information only.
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

/* FARAIZ_CORE_START */
/* ------------------------------------------------------------------ */
/* 2) Faraiz (Hanafi) — extended heirs, hajb, asaba, awl, radd,       */
/*    MFLO 1961 s.4 branches (per stirpes). General information only. */
/* ------------------------------------------------------------------ */

export interface FaraizBranch {
  /** deceased child through whom grandchildren inherit (MFLO s.4) */
  type: "son" | "daughter";
  grandsons: number;
  granddaughters: number;
}

export interface FaraizInput {
  deceased: "male" | "female";
  /** legacy: spouse present (wife if deceased male, husband if female) */
  spouse: boolean;
  husband?: boolean;
  wife?: boolean;
  /** number of wives (1-4); overrides wife flag */
  wives?: number;
  sons: number;
  daughters: number;
  father: boolean;
  mother: boolean;
  grandfather?: boolean;
  paternalGrandmother?: boolean;
  maternalGrandmother?: boolean;
  fullBrothers?: number;
  fullSisters?: number;
  paternalBrothers?: number;
  paternalSisters?: number;
  maternalSiblings?: number;
  branches?: FaraizBranch[];
}

export interface FaraizAssets {
  /** estate land already converted to shotangsho */
  landShotangsho?: number;
  goldVori?: number;
  silverVori?: number;
  money?: number;
}

export interface FaraizReportRow {
  key: string;
  label: string;
  count: number;
  share: number;
  shareEach: number;
  fraction: string;
  percent: number;
  landShotangsho: number;
  landKatha: number;
  landShotangshoEach: number;
  goldVori: number;
  goldVoriEach: number;
  silverVori: number;
  silverVoriEach: number;
  money?: number;
  moneyEach?: number;
  rule: string;
  /** per-person detail where shareEach is not uniform (MFLO branches) */
  detail?: string;
}

export interface FaraizReport {
  rows: FaraizReportRow[];
  note: string;
  steps: string[];
  blocked: string[];
  errors: string[];
  totalShotangsho: number;
  totalKatha: number;
  totalGoldVori: number;
  totalSilverVori: number;
  amount: number;
  allocated: number;
}

export interface FaraizShares {
  spouse?: number;
  father?: number;
  mother?: number;
  daughters?: number;
  sonEach?: number;
  daughterEach?: number;
  unallocated?: number;
  [key: string]: number | undefined;
}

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

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

const bnFmt = (n: number, digits = 2) =>
  toBnDigits(
    Number(n).toLocaleString("en-US", {
      maximumFractionDigits: digits,
      minimumFractionDigits: 0,
    }),
  );

/** Best rational approximation (continued fractions), Bangla digits. */
export function shareFraction(share: number, maxDenominator = 10000): string {
  if (!Number.isFinite(share) || share <= 0) return "০";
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

interface FaraizEntry {
  key: string;
  label: string;
  count: number;
  order: number;
  share: number;
  fixedShare: number;
  rule: string;
  branch?: FaraizBranch;
  branchIndex?: number;
}

const FIXED = "কুরআন-নির্ধারিত নির্দিষ্ট অংশ (ফারয)";
const RESIDUARY = "অবশিষ্টাংশী (আসাবা) হিসেবে নির্দিষ্ট অংশ বণ্টনের পর অবশিষ্ট অংশ";

export function faraizCalculate(
  o: FaraizInput,
  assets: FaraizAssets = {},
): FaraizReport {
  const errors: string[] = [];
  const blocked: string[] = [];
  const steps: string[] = [];

  const countFields: [string, number | undefined][] = [
    ["ছেলে", o.sons], ["মেয়ে", o.daughters],
    ["আপন ভাই", o.fullBrothers], ["আপন বোন", o.fullSisters],
    ["বৈমাত্রেয় ভাই", o.paternalBrothers], ["বৈমাত্রেয় বোন", o.paternalSisters],
    ["বৈপিত্রেয় ভাই-বোন", o.maternalSiblings], ["স্ত্রী", o.wives],
  ];
  for (const [label, v] of countFields) {
    if (v !== undefined && (!Number.isFinite(v) || v < 0 || !Number.isInteger(v)))
      errors.push(`${label}ের সংখ্যা সঠিকভাবে দিন (০ বা তার বেশি পূর্ণ সংখ্যা)।`);
  }
  const branches = o.branches ?? [];
  branches.forEach((b, i) => {
    if (
      !Number.isInteger(b.grandsons) || !Number.isInteger(b.granddaughters) ||
      b.grandsons < 0 || b.granddaughters < 0
    )
      errors.push(`মৃত সন্তানের শাখা ${toBnDigits(i + 1)}: নাতি-নাতনির সংখ্যা সঠিকভাবে দিন।`);
    else if (b.grandsons + b.granddaughters === 0)
      errors.push(
        `মৃত সন্তানের শাখা ${toBnDigits(i + 1)}: অন্তত একজন নাতি বা নাতনি থাকতে হবে, নইলে শাখাটি মুছে দিন।`,
      );
  });

  const wives = o.wives ?? (o.wife ? 1 : 0);
  const hasHusband = !!o.husband;
  const hasWife = wives > 0;
  if (hasHusband && hasWife)
    errors.push("স্বামী ও স্ত্রী দুজনেই একসঙ্গে ওয়ারিশ হতে পারেন না — যেকোনো একজনকে বেছে নিন।");
  if (o.deceased === "male" && hasHusband)
    errors.push("মৃত ব্যক্তি পুরুষ হলে ওয়ারিশ হবেন স্ত্রী, স্বামী নয়।");
  if (o.deceased === "female" && hasWife)
    errors.push("মৃত ব্যক্তি নারী হলে ওয়ারিশ হবেন স্বামী, স্ত্রী নয়।");
  if (wives > 4) errors.push("স্ত্রীর সংখ্যা সর্বোচ্চ ৪ জন হতে পারে।");
  for (const [label, v] of [
    ["জমি", assets.landShotangsho], ["সোনা", assets.goldVori],
    ["রুপা", assets.silverVori], ["টাকা", assets.money],
  ] as [string, number | undefined][]) {
    if (v !== undefined && (!Number.isFinite(v) || v < 0))
      errors.push(`${label}র পরিমাণ ঋণাত্মক হতে পারে না।`);
  }

  const land = Math.max(0, assets.landShotangsho ?? 0);
  const gold = Math.max(0, assets.goldVori ?? 0);
  const silver = Math.max(0, assets.silverVori ?? 0);
  const money = Math.max(0, assets.money ?? 0);
  const empty: FaraizReport = {
    rows: [], note: "", steps, blocked, errors,
    totalShotangsho: land, totalKatha: shotangshoToKatha(land),
    totalGoldVori: gold, totalSilverVori: silver, amount: money, allocated: 0,
  };
  if (errors.length) return empty;

  const sons = o.sons || 0;
  const daughters = o.daughters || 0;
  const sonBranches = branches.filter((b) => b.type === "son");
  const daughterBranches = branches.filter((b) => b.type === "daughter");
  const sonUnits = sons + sonBranches.length;
  const daughterUnits = daughters + daughterBranches.length;
  const descendants = sonUnits + daughterUnits > 0;
  const maleDescendant = sonUnits > 0;

  const fullBrothers = o.fullBrothers || 0;
  const fullSisters = o.fullSisters || 0;
  const paternalBrothers = o.paternalBrothers || 0;
  const paternalSisters = o.paternalSisters || 0;
  const maternalSiblings = o.maternalSiblings || 0;
  const siblingCount =
    fullBrothers + fullSisters + paternalBrothers + paternalSisters + maternalSiblings;

  const father = !!o.father;
  const mother = !!o.mother;
  const grandfather = !!o.grandfather && !father;
  if (o.grandfather && father)
    blocked.push("দাদা — পিতা জীবিত থাকায় হজব (বঞ্চিত) হয়েছেন, পিতা দাদার চেয়ে নিকটতর।");

  const grandmothers: { key: string; label: string }[] = [];
  if (o.paternalGrandmother) {
    if (mother) blocked.push("দাদি — মাতা জীবিত থাকায় হজব হয়েছেন।");
    else if (father) blocked.push("দাদি — পিতা জীবিত থাকায় হানাফি মতে হজব হয়েছেন।");
    else grandmothers.push({ key: "paternalGrandmother", label: "দাদি" });
  }
  if (o.maternalGrandmother) {
    if (mother) blocked.push("নানি — মাতা জীবিত থাকায় হজব হয়েছেন।");
    else grandmothers.push({ key: "maternalGrandmother", label: "নানি" });
  }

  // Hajb of siblings (Hanafi: grandfather stands in father's place)
  const siblingBlocker = maleDescendant
    ? "ছেলে (বা মৃত ছেলের শাখা)"
    : father
      ? "পিতা"
      : grandfather
        ? "দাদা (হানাফি মতে পিতার স্থানে)"
        : null;
  const siblingsBlocked = !!siblingBlocker;
  if (siblingsBlocked) {
    if (fullBrothers + fullSisters > 0)
      blocked.push(`আপন ভাই-বোন — ${siblingBlocker} থাকায় হজব হয়েছেন।`);
    if (paternalBrothers + paternalSisters > 0)
      blocked.push(`বৈমাত্রেয় ভাই-বোন — ${siblingBlocker} থাকায় হজব হয়েছেন।`);
  }
  const maternalBlocked = descendants || father || grandfather;
  if (maternalSiblings > 0 && maternalBlocked)
    blocked.push(
      `বৈপিত্রেয় ভাই-বোন — ${descendants ? "সন্তান/মৃত সন্তানের শাখা" : father ? "পিতা" : "দাদা"} থাকায় হজব হয়েছেন।`,
    );

  const entries = new Map<string, FaraizEntry>();
  const addEntry = (
    key: string, label: string, count: number, order: number,
    fixedShare: number, rule: string,
    branch?: FaraizBranch, branchIndex?: number,
  ): FaraizEntry => {
    const e: FaraizEntry = {
      key, label, count, order, share: fixedShare, fixedShare, rule, branch, branchIndex,
    };
    entries.set(key, e);
    return e;
  };

  /* ---- Fixed shares (fard) ---- */
  const spousePresent = hasHusband || hasWife || o.spouse;
  if (spousePresent) {
    const isWife = hasWife || (o.spouse && o.deceased === "male");
    const share = isWife
      ? descendants ? 1 / 8 : 1 / 4
      : descendants ? 1 / 4 : 1 / 2;
    const count = isWife ? Math.max(1, wives) : 1;
    addEntry(
      "spouse",
      isWife ? (count > 1 ? `স্ত্রী × ${toBnDigits(count)}` : "স্ত্রী") : "স্বামী",
      count, 1, share,
      `${FIXED}: ${descendants ? "সন্তান/মৃত সন্তানের শাখা থাকায়" : "সন্তান না থাকায়"} ` +
        `${isWife ? "স্ত্রীর" : "স্বামীর"} নির্দিষ্ট অংশ ${shareFraction(share)}` +
        (count > 1 ? `, ${toBnDigits(count)} স্ত্রী সমান ভাগে পাবেন` : ""),
    );
  }

  if (father) {
    addEntry("father", "পিতা", 1, 2, descendants ? 1 / 6 : 0,
      descendants
        ? maleDescendant
          ? `${FIXED}: ছেলে থাকায় পিতার নির্দিষ্ট অংশ ১/৬`
          : `${FIXED} ১/৬ এবং ছেলে না থাকায় অবশিষ্টাংশও (আসাবা) পিতা পাবেন`
        : `${RESIDUARY}: সন্তান না থাকায় পিতা অবশিষ্ট পুরোটা পাবেন`);
  }
  if (grandfather) {
    addEntry("grandfather", "দাদা", 1, 3, descendants ? 1 / 6 : 0,
      descendants
        ? maleDescendant
          ? `${FIXED}: পিতা না থাকায় দাদা পিতার স্থানে, ছেলে থাকায় নির্দিষ্ট অংশ ১/৬`
          : `${FIXED} ১/৬ এবং ছেলে না থাকায় অবশিষ্টাংশও দাদা পাবেন (হানাফি মতে পিতার স্থানে)`
        : `${RESIDUARY}: পিতা ও সন্তান না থাকায় দাদা অবশিষ্ট পুরোটা পাবেন (হানাফি মতে পিতার স্থানে)`);
  }
  if (mother) {
    const umari = spousePresent && father && !descendants && siblingCount < 2;
    const spouseShare = entries.get("spouse")?.fixedShare ?? 0;
    const share = descendants || siblingCount >= 2 ? 1 / 6 : umari ? (1 - spouseShare) / 3 : 1 / 3;
    addEntry("mother", "মাতা", 1, 4, share,
      `${FIXED}: ` +
        (descendants
          ? "সন্তান থাকায় মাতার নির্দিষ্ট অংশ ১/৬"
          : siblingCount >= 2
            ? "দুই বা ততোধিক ভাই-বোন থাকায় মাতার অংশ ১/৩ থেকে কমে ১/৬ (হজবুন নুকসান)"
            : umari
              ? "উমারিয়্যাতান: স্বামী/স্ত্রীর অংশের পর অবশিষ্টের ১/৩"
              : "সন্তান ও দুই ভাই-বোন না থাকায় মাতার নির্দিষ্ট অংশ ১/৩"));
  }
  grandmothers.forEach((g, i) => {
    addEntry(g.key, g.label, 1, 5 + i, (1 / 6) / grandmothers.length,
      `${FIXED}: ${g.label}র অংশ ১/৬` +
        (grandmothers.length > 1 ? ", দাদি ও নানি মিলে ১/৬ সমান ভাগে পাবেন" : " (মাতা না থাকায়)"));
  });

  // Daughters / deceased-daughter branches: fixed only when no son unit
  if (daughterUnits > 0 && !maleDescendant) {
    const total = daughterUnits === 1 ? 1 / 2 : 2 / 3;
    const perUnit = total / daughterUnits;
    if (daughters > 0)
      addEntry("daughters", `মেয়ে × ${toBnDigits(daughters)}`, daughters, 10,
        perUnit * daughters,
        `${FIXED}: ছেলে না থাকায় ${daughterUnits === 1 ? "একমাত্র মেয়ের অংশ ১/২" : "মেয়েদের মোট অংশ ২/৩ সমান ভাগে"}`);
    daughterBranches.forEach((b, i) => {
      addEntry(`branch-d-${i}`,
        `মৃত মেয়ের সন্তান (শাখা ${toBnDigits(i + 1)}): নাতি ${toBnDigits(b.grandsons)}, নাতনি ${toBnDigits(b.granddaughters)}`,
        b.grandsons + b.granddaughters, 12 + i, perUnit,
        `MFLO ১৯৬১ ধারা ৪: মৃত মেয়ে বেঁচে থাকলে যে অংশ পেতেন (${shareFraction(perUnit)}), ` +
          `তা তাঁর সন্তানরা শাখা হিসেবে পাবেন; শাখার ভেতরে নাতি:নাতনি = ২:১`,
        b, i);
    });
  }

  // Sisters: fixed, residuary with brother, or asaba with daughters
  const fullSisterMode: "blocked" | "residuary" | "asabaWithDaughters" | "fixed" | "none" =
    fullSisters === 0 ? "none"
    : siblingsBlocked ? "blocked"
    : fullBrothers > 0 ? "residuary"
    : daughterUnits > 0 ? "asabaWithDaughters"
    : "fixed";
  if (fullSisterMode === "fixed") {
    const share = fullSisters === 1 ? 1 / 2 : 2 / 3;
    addEntry("fullSisters", `আপন বোন × ${toBnDigits(fullSisters)}`, fullSisters, 21, share,
      `${FIXED}: ছেলে, পিতা/দাদা ও আপন ভাই না থাকায় ${fullSisters === 1 ? "একমাত্র আপন বোনের অংশ ১/২" : "আপন বোনদের মোট অংশ ২/৩ সমান ভাগে"}`);
  }

  const paternalBrotherEligible =
    paternalBrothers > 0 && !siblingsBlocked && fullBrothers === 0 &&
    fullSisterMode !== "asabaWithDaughters";
  if (paternalBrothers > 0 && !siblingsBlocked && fullBrothers > 0)
    blocked.push("বৈমাত্রেয় ভাই-বোন — আপন ভাই থাকায় হজব হয়েছেন।");
  if (paternalBrothers > 0 && fullSisterMode === "asabaWithDaughters")
    blocked.push("বৈমাত্রেয় ভাই-বোন — মেয়ের সঙ্গে আপন বোন আসাবা হওয়ায় হজব হয়েছেন।");

  type PaternalSisterMode = "blocked" | "residuary" | "asabaWithDaughters" | "fixed" | "completing" | "none";
  let paternalSisterMode: PaternalSisterMode = "none";
  if (paternalSisters > 0) {
    if (siblingsBlocked || fullBrothers > 0 || fullSisterMode === "asabaWithDaughters")
      paternalSisterMode = "blocked";
    else if (paternalBrotherEligible) paternalSisterMode = "residuary";
    else if (fullSisters >= 2) {
      paternalSisterMode = "blocked";
      blocked.push("বৈমাত্রেয় বোন — দুই বা ততোধিক আপন বোন ২/৩ পূর্ণ করায় হজব হয়েছেন।");
    } else if (fullSisters === 1) paternalSisterMode = "completing";
    else if (daughterUnits > 0) paternalSisterMode = "asabaWithDaughters";
    else paternalSisterMode = "fixed";
  }
  if (paternalSisterMode === "fixed") {
    const share = paternalSisters === 1 ? 1 / 2 : 2 / 3;
    addEntry("paternalSisters", `বৈমাত্রেয় বোন × ${toBnDigits(paternalSisters)}`,
      paternalSisters, 24, share,
      `${FIXED}: আপন ভাই-বোন না থাকায় বৈমাত্রেয় বোনদের অংশ ${shareFraction(share)}`);
  }
  if (paternalSisterMode === "completing") {
    addEntry("paternalSisters", `বৈমাত্রেয় বোন × ${toBnDigits(paternalSisters)}`,
      paternalSisters, 24, 1 / 6,
      `${FIXED}: এক আপন বোনের ১/২-এর সঙ্গে ২/৩ পূর্ণ করতে বৈমাত্রেয় বোনদের অংশ ১/৬`);
  }

  if (maternalSiblings > 0 && !maternalBlocked) {
    const share = maternalSiblings === 1 ? 1 / 6 : 1 / 3;
    addEntry("maternalSiblings", `বৈপিত্রেয় ভাই-বোন × ${toBnDigits(maternalSiblings)}`,
      maternalSiblings, 26, share,
      `${FIXED}: সন্তান, পিতা ও দাদা না থাকায় বৈপিত্রেয় ভাই-বোনদের অংশ ${shareFraction(share)}, ` +
        `ছেলে-মেয়ে নির্বিশেষে সমান ভাগে`);
  }

  /* ---- Residue / awl / radd ---- */
  const fixedSum = [...entries.values()].reduce((a, e) => a + e.fixedShare, 0);
  let note = "";
  let unallocated = 0;

  steps.push(
    descendants
      ? `সন্তান/মৃত সন্তানের শাখা আছে (${maleDescendant ? "ছেলে বা মৃত ছেলের শাখা" : "শুধু মেয়ে বা মৃত মেয়ের শাখা"}), তাই স্বামী/স্ত্রী ও মাতার অংশ কমেছে।`
      : "সন্তান বা মৃত সন্তানের শাখা নেই।",
  );
  if (blocked.length) steps.push(`হজব (বঞ্চিত): ${blocked.join(" ")}`);
  const fixedList = [...entries.values()]
    .filter((e) => e.fixedShare > 0)
    .map((e) => `${e.label} ${shareFraction(e.fixedShare)}`)
    .join(", ");
  steps.push(
    fixedList
      ? `প্রথমে নির্দিষ্ট অংশ (ফারয) দেওয়া হলো: ${fixedList}। মোট ${shareFraction(fixedSum)}।`
      : "নির্দিষ্ট অংশের (ফারয) কোনো ওয়ারিশ নেই।",
  );
  if (branches.length)
    steps.push(
      "মৃত ছেলে/মেয়ের সন্তানরা Muslim Family Laws Ordinance 1961-এর ৪ ধারা অনুযায়ী " +
        "তাঁদের বাবা/মা বেঁচে থাকলে যে অংশ পেতেন, শাখা হিসেবে সেই অংশই পাচ্ছেন (per stirpes); " +
        "শাখার ভেতরে নাতি ও নাতনির মধ্যে ২:১ অনুপাতে ভাগ হচ্ছে।",
    );

  if (fixedSum > 1 + 1e-12) {
    // Awl: scale fixed shares down; residuaries receive nothing.
    for (const e of entries.values()) {
      e.share = e.fixedShare / fixedSum;
      if (e.fixedShare > 0) e.rule += "; আউলের কারণে আনুপাতিকভাবে কমেছে";
    }
    note = "আউল (ʿawl) প্রযোজ্য: নির্দিষ্ট অংশের যোগফল ১-এর বেশি হওয়ায় আনুপাতিকভাবে কমানো হয়েছে।";
    steps.push(
      `নির্দিষ্ট অংশের যোগফল ${shareFraction(fixedSum)} — পুরো সম্পত্তির (১) চেয়ে বেশি। ` +
        `তাই আউল প্রযোজ্য: প্রত্যেকের অংশ আনুপাতিকভাবে কমিয়ে মোট ১ করা হলো, অবশিষ্টাংশী (আসাবা) কেউ কিছু পাবেন না।`,
    );
  } else {
    const residue = Math.max(0, 1 - fixedSum);
    // Residuary groups in priority order: [entry factory, weight]
    interface ResItem { make: () => FaraizEntry; weight: number }
    let resItems: ResItem[] = [];
    let resName = "";

    if (maleDescendant) {
      resName = "ছেলে-মেয়ে ও মৃত সন্তানের শাখা";
      if (sons > 0)
        resItems.push({
          weight: 2 * sons,
          make: () => addEntry("sons", `ছেলে × ${toBnDigits(sons)}`, sons, 9, 0,
            `${RESIDUARY}; ছেলে ও মেয়ের মধ্যে ২:১ অনুপাতে (ছেলে মেয়ের দ্বিগুণ)`),
        });
      if (daughters > 0)
        resItems.push({
          weight: daughters,
          make: () => addEntry("daughters", `মেয়ে × ${toBnDigits(daughters)}`, daughters, 10, 0,
            `${RESIDUARY}; ভাইয়ের সঙ্গে ২:১ অনুপাতে (মেয়ে ছেলের অর্ধেক)`),
        });
      sonBranches.forEach((b, i) =>
        resItems.push({
          weight: 2,
          make: () => addEntry(`branch-s-${i}`,
            `মৃত ছেলের সন্তান (শাখা ${toBnDigits(i + 1)}): নাতি ${toBnDigits(b.grandsons)}, নাতনি ${toBnDigits(b.granddaughters)}`,
            b.grandsons + b.granddaughters, 11 + i, 0,
            `MFLO ১৯৬১ ধারা ৪: মৃত ছেলে বেঁচে থাকলে অবশিষ্টাংশী হিসেবে যে অংশ পেতেন, ` +
              `তা তাঁর সন্তানরা শাখা হিসেবে পাবেন; শাখার ভেতরে নাতি:নাতনি = ২:১`, b, i),
        }),
      );
      daughterBranches.forEach((b, i) =>
        resItems.push({
          weight: 1,
          make: () => addEntry(`branch-d-${i}`,
            `মৃত মেয়ের সন্তান (শাখা ${toBnDigits(i + 1)}): নাতি ${toBnDigits(b.grandsons)}, নাতনি ${toBnDigits(b.granddaughters)}`,
            b.grandsons + b.granddaughters, 12 + i, 0,
            `MFLO ১৯৬১ ধারা ৪: মৃত মেয়ে বেঁচে থাকলে ভাইয়ের সঙ্গে ২:১ অনুপাতে যে অংশ পেতেন, ` +
              `তা তাঁর সন্তানরা শাখা হিসেবে পাবেন; শাখার ভেতরে নাতি:নাতনি = ২:১`, b, i),
        }),
      );
    } else if (father || grandfather) {
      resName = father ? "পিতা" : "দাদা";
      const key = father ? "father" : "grandfather";
      resItems = [{ weight: 1, make: () => entries.get(key)! }];
    } else if (fullBrothers > 0 && !siblingsBlocked) {
      resName = "আপন ভাই-বোন";
      resItems.push({
        weight: 2 * fullBrothers,
        make: () => addEntry("fullBrothers", `আপন ভাই × ${toBnDigits(fullBrothers)}`,
          fullBrothers, 20, 0,
          `${RESIDUARY}; আপন ভাই ও বোনের মধ্যে ২:১ অনুপাতে`),
      });
      if (fullSisters > 0)
        resItems.push({
          weight: fullSisters,
          make: () => addEntry("fullSisters", `আপন বোন × ${toBnDigits(fullSisters)}`,
            fullSisters, 21, 0,
            `${RESIDUARY}; আপন ভাইয়ের সঙ্গে ২:১ অনুপাতে (বোন ভাইয়ের অর্ধেক)`),
        });
    } else if (fullSisterMode === "asabaWithDaughters") {
      resName = "আপন বোন (মেয়ের সঙ্গে আসাবা)";
      resItems = [{
        weight: 1,
        make: () => addEntry("fullSisters", `আপন বোন × ${toBnDigits(fullSisters)}`,
          fullSisters, 21, 0,
          `আসাবা মা'আল গাইর: মেয়ে থাকায় আপন বোন নির্দিষ্ট অংশের বদলে অবশিষ্টাংশ পাবেন, সমান ভাগে`),
      }];
    } else if (paternalBrotherEligible) {
      resName = "বৈমাত্রেয় ভাই-বোন";
      resItems.push({
        weight: 2 * paternalBrothers,
        make: () => addEntry("paternalBrothers", `বৈমাত্রেয় ভাই × ${toBnDigits(paternalBrothers)}`,
          paternalBrothers, 23, 0,
          `${RESIDUARY}; বৈমাত্রেয় ভাই ও বোনের মধ্যে ২:১ অনুপাতে`),
      });
      if (paternalSisterMode === "residuary")
        resItems.push({
          weight: paternalSisters,
          make: () => addEntry("paternalSisters", `বৈমাত্রেয় বোন × ${toBnDigits(paternalSisters)}`,
            paternalSisters, 24, 0,
            `${RESIDUARY}; বৈমাত্রেয় ভাইয়ের সঙ্গে ২:১ অনুপাতে`),
        });
    } else if (paternalSisterMode === "asabaWithDaughters") {
      resName = "বৈমাত্রেয় বোন (মেয়ের সঙ্গে আসাবা)";
      resItems = [{
        weight: 1,
        make: () => addEntry("paternalSisters", `বৈমাত্রেয় বোন × ${toBnDigits(paternalSisters)}`,
          paternalSisters, 24, 0,
          `আসাবা মা'আল গাইর: মেয়ে থাকায় বৈমাত্রেয় বোন অবশিষ্টাংশ পাবেন, সমান ভাগে`),
      }];
    }

    if (residue > 1e-12 && resItems.length) {
      const totalWeight = resItems.reduce((a, r) => a + r.weight, 0);
      for (const item of resItems) {
        const e = item.make();
        e.share += (residue * item.weight) / totalWeight;
      }
      steps.push(
        `নির্দিষ্ট অংশের পর অবশিষ্ট থাকে ${shareFraction(residue)} (${bnFmt(residue * 100)}%)। ` +
          `এই অবশিষ্টাংশ আসাবা হিসেবে পাবেন: ${resName}।`,
      );
    } else if (residue > 1e-12) {
      // Radd: return residue to fixed-share heirs other than spouse.
      const nonSpouse = [...entries.values()].filter(
        (e) => e.key !== "spouse" && e.fixedShare > 0,
      );
      if (nonSpouse.length) {
        const base = nonSpouse.reduce((a, e) => a + e.fixedShare, 0);
        for (const e of nonSpouse) {
          e.share += (residue * e.fixedShare) / base;
          e.rule += "; রাদ্দে অবশিষ্ট অংশ থেকে আনুপাতিকভাবে বেড়েছে";
        }
        note =
          "রাদ্দ (radd) প্রযোজ্য: অবশিষ্ট অংশ স্বামী/স্ত্রী ছাড়া অন্য নির্দিষ্ট অংশীদারদের মধ্যে আনুপাতিকভাবে ফেরত দেওয়া হয়েছে।";
        steps.push(
          `নির্দিষ্ট অংশের পর অবশিষ্ট ${shareFraction(residue)} (${bnFmt(residue * 100)}%) থাকে, ` +
            `কিন্তু অবশিষ্টাংশী (আসাবা) কেউ নেই। তাই রাদ্দ প্রযোজ্য: অবশিষ্টাংশ স্বামী/স্ত্রী ছাড়া ` +
            `অন্য নির্দিষ্ট অংশীদারদের মধ্যে তাঁদের অংশের অনুপাতে ফেরত দেওয়া হলো।`,
        );
      } else {
        unallocated = residue;
        note =
          "অবশিষ্ট অংশের জন্য অন্য ওয়ারিশ/বাইতুল মালের বিধান প্রযোজ্য হতে পারে — আইনজীবীর পরামর্শ নিন।";
        steps.push(
          `অবশিষ্ট ${shareFraction(residue)} (${bnFmt(residue * 100)}%)-এর জন্য এই তালিকায় কোনো ওয়ারিশ নেই — ` +
            `অন্য আত্মীয় (যিল আরহাম) বা বাইতুল মালের বিধান প্রযোজ্য হতে পারে।`,
        );
      }
    } else {
      steps.push("নির্দিষ্ট অংশেই পুরো সম্পত্তি বণ্টন হয়ে গেছে, অবশিষ্ট কিছু থাকে না।");
    }
  }

  const sorted = [...entries.values()]
    .filter((e) => e.share > 1e-12)
    .sort((a, b) => a.order - b.order);

  const rows: FaraizReportRow[] = sorted.map((e) => {
    const each = e.share / Math.max(1, e.count);
    let detail: string | undefined;
    if (e.branch) {
      const b = e.branch;
      const unit = e.share / (2 * b.grandsons + b.granddaughters);
      const parts: string[] = [];
      if (b.grandsons > 0)
        parts.push(
          `প্রত্যেক নাতি ${shareFraction(2 * unit)} (${bnFmt(2 * unit * 100)}%)` +
            (land > 0 ? ` • ${bnFmt(land * 2 * unit, 3)} শতাংশ জমি` : "") +
            (gold > 0 ? ` • ${bnFmt(gold * 2 * unit, 3)} ভরি সোনা` : "") +
            (silver > 0 ? ` • ${bnFmt(silver * 2 * unit, 3)} ভরি রুপা` : "") +
            (money > 0 ? ` • ৳${bnFmt(money * 2 * unit, 0)}` : ""),
        );
      if (b.granddaughters > 0)
        parts.push(
          `প্রত্যেক নাতনি ${shareFraction(unit)} (${bnFmt(unit * 100)}%)` +
            (land > 0 ? ` • ${bnFmt(land * unit, 3)} শতাংশ জমি` : "") +
            (gold > 0 ? ` • ${bnFmt(gold * unit, 3)} ভরি সোনা` : "") +
            (silver > 0 ? ` • ${bnFmt(silver * unit, 3)} ভরি রুপা` : "") +
            (money > 0 ? ` • ৳${bnFmt(money * unit, 0)}` : ""),
        );
      detail = parts.join("; ");
    }
    return {
      key: e.key, label: e.label, count: e.count,
      share: e.share, shareEach: each,
      fraction: shareFraction(e.share), percent: e.share * 100,
      landShotangsho: land * e.share,
      landKatha: shotangshoToKatha(land * e.share),
      landShotangshoEach: land * each,
      goldVori: gold * e.share, goldVoriEach: gold * each,
      silverVori: silver * e.share, silverVoriEach: silver * each,
      money: money > 0 ? money * e.share : undefined,
      moneyEach: money > 0 ? money * each : undefined,
      rule: e.rule, detail,
    };
  });

  if (unallocated > 1e-12) {
    rows.push({
      key: "unallocated", label: "অবণ্টিত অবশিষ্ট", count: 1,
      share: unallocated, shareEach: unallocated,
      fraction: shareFraction(unallocated), percent: unallocated * 100,
      landShotangsho: land * unallocated,
      landKatha: shotangshoToKatha(land * unallocated),
      landShotangshoEach: land * unallocated,
      goldVori: gold * unallocated, goldVoriEach: gold * unallocated,
      silverVori: silver * unallocated, silverVoriEach: silver * unallocated,
      money: money > 0 ? money * unallocated : undefined,
      moneyEach: money > 0 ? money * unallocated : undefined,
      rule: "এই তালিকার ওয়ারিশদের মধ্যে এই অংশের কেউ নেই — অন্য ওয়ারিশ/বাইতুল মালের বিধান প্রযোজ্য হতে পারে",
    });
  }

  return {
    rows, note, steps, blocked, errors,
    totalShotangsho: land, totalKatha: shotangshoToKatha(land),
    totalGoldVori: gold, totalSilverVori: silver, amount: money,
    allocated: rows.reduce((a, r) => a + r.share, 0),
  };
}

/** Legacy wrapper: group shares keyed by heir type. */
export function faraizShares(o: FaraizInput): { shares: FaraizShares; note: string } {
  const rep = faraizCalculate(o, {});
  const shares: FaraizShares = {};
  for (const r of rep.rows) {
    shares[r.key] = r.share;
    if (r.key === "sons") shares.sonEach = r.shareEach;
    if (r.key === "daughters" && (o.sons || 0) > 0) shares.daughterEach = r.shareEach;
  }
  return { shares, note: rep.note };
}

/**
 * Detailed faraiz report. `totalShotangsho` is estate land in shotangsho;
 * `amount` is optional estate money; `extra` adds gold/silver (vori).
 */
export function faraizReport(
  o: FaraizInput,
  totalShotangsho: number,
  amount = 0,
  extra: { goldVori?: number; silverVori?: number } = {},
): FaraizReport {
  return faraizCalculate(o, {
    landShotangsho: totalShotangsho,
    money: amount,
    goldVori: extra.goldVori ?? 0,
    silverVori: extra.silverVori ?? 0,
  });
}
/* FARAIZ_CORE_END */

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

const cleanKm = (km: number) =>
  Number.isFinite(km) ? Math.max(0, km) : 0;

/** Itemised marriage cost: registration + travel + miscellaneous. */
export function marriageCost(denmohor: number, distanceKm: number): {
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
