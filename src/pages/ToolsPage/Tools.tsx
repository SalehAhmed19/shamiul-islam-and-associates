import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Map,
  Scale,
  Receipt,
  Heart,
  MessageCircle,
  FileImage,
  FileText,
} from "lucide-react";
import SEO from "@/components/SEO";
import {
  LAND_UNITS,
  LAND_UNIT_ORDER,
  LAND_TO_SHOTANGSHO,
  SHAPES,
  convertLand,
  shapeArea,
  faraizCalculate,
  divorceCost,
  marriageCost,
  niDeadlines,
  type FaraizBranch,
  type FaraizLandUnit,
  type FaraizReportRow,
  type LandUnit,
  type LengthUnit,
  type ShapeId,
} from "./calculators";
import {
  FARAIZ_DISCLAIMER,
  PIE_COLORS,
  downloadFaraizPdf,
  downloadFaraizPng,
  type FaraizReportMeta,
} from "./faraizReport";
import "./tools.css";

/**
 * Tools Hub (/tools) — 4 free legal calculators, Bangla UI.
 * Converted from the approved demo (law-firm-site/tools-hub-demo):
 * জমি পরিমাপ · ফারায়েজ (জমিসহ) · NI Act সময়সীমা · বিবাহ নিবন্ধন ফি.
 * All logic lives in ./calculators.ts (pure, unit-tested).
 * Deep links: /tools#land | #faraez | #ni | #marriage
 */

type ToolId = "land" | "faraez" | "ni" | "marriage";

const TOOLS: {
  id: ToolId;
  icon: typeof Map;
  title: string;
  desc: string;
}[] = [
  { id: "land", icon: Map, title: "জমি পরিমাপ", desc: "শতাংশ, কাঠা, বিঘা, একর রূপান্তর" },
  { id: "faraez", icon: Scale, title: "ফারায়েজ হিসাব", desc: "ইসলামি উত্তরাধিকারের অংশ" },
  { id: "ni", icon: Receipt, title: "NI Act সময়সীমা", desc: "চেক ডিজঅনার মামলার ডেডলাইন" },
  { id: "marriage", icon: Heart, title: "বিবাহ ও তালাক নিবন্ধন ফি", desc: "দেনমোহর, যাতায়াত ও বিবিধসহ মোট খরচ" },
];

const bn = (n: number, digits = 2) =>
  Number(n).toLocaleString("bn-BD", { maximumFractionDigits: digits });
const taka = (n: number) => "৳" + Math.round(n).toLocaleString("bn-BD");
const fmtDate = (d: Date) =>
  d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
const isoDate = (d: Date) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
};
const num = (s: string) => {
  const v = parseFloat(s);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

const SHAPE_DEFAULTS: Record<ShapeId, string[]> = {
  rectangle: ["60", "40"],
  triangleBase: ["50", "30"],
  triangleSides: ["30", "40", "50"],
  quadrilateral: ["40", "30", "40", "30", "50"],
  trapezoid: ["60", "40", "30"],
  circle: ["20"],
};

/** Small labelled diagram for the selected plot shape. */
function ShapeDiagram({ shape }: { shape: ShapeId }) {
  const common = {
    fill: "rgba(219,182,113,0.18)",
    stroke: "#c49a4a",
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const,
  };
  const label = {
    fill: "#16233f",
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Hind Siliguri',sans-serif",
  };
  const dash = { stroke: "#5b6b84", strokeWidth: 1.8, strokeDasharray: "5 4" };
  return (
    <svg
      className="rd-tools-diagram"
      viewBox="0 0 240 160"
      role="img"
      aria-label="জমির আকৃতির চিত্র"
    >
      {shape === "rectangle" && (
        <>
          <rect x="35" y="30" width="170" height="100" {...common} />
          <text x="112" y="22" {...label}>দৈর্ঘ্য</text>
          <text x="8" y="85" {...label}>প্রস্থ</text>
        </>
      )}
      {shape === "triangleBase" && (
        <>
          <polygon points="35,130 205,130 150,30" {...common} />
          <line x1="150" y1="30" x2="150" y2="130" {...dash} />
          <text x="105" y="150" {...label}>ভূমি</text>
          <text x="158" y="85" {...label}>উচ্চতা</text>
        </>
      )}
      {shape === "triangleSides" && (
        <>
          <polygon points="35,130 205,130 120,30" {...common} />
          <text x="55" y="75" {...label}>গ</text>
          <text x="172" y="75" {...label}>খ</text>
          <text x="112" y="150" {...label}>ক</text>
        </>
      )}
      {shape === "quadrilateral" && (
        <>
          <polygon points="45,125 70,35 185,45 205,120" {...common} />
          <line x1="45" y1="125" x2="185" y2="45" {...dash} />
          <text x="38" y="145" {...label}>ক</text>
          <text x="58" y="28" {...label}>খ</text>
          <text x="188" y="38" {...label}>গ</text>
          <text x="208" y="128" {...label}>ঘ</text>
          <text x="108" y="78" {...label}>কর্ণ কগ</text>
        </>
      )}
      {shape === "trapezoid" && (
        <>
          <polygon points="30,130 210,130 175,40 70,40" {...common} />
          <line x1="70" y1="40" x2="70" y2="130" {...dash} />
          <text x="95" y="32" {...label}>সমান্তরাল বাহু ২</text>
          <text x="80" y="150" {...label}>সমান্তরাল বাহু ১</text>
          <text x="76" y="90" {...label}>উচ্চতা</text>
        </>
      )}
      {shape === "circle" && (
        <>
          <circle cx="120" cy="80" r="58" {...common} />
          <line x1="120" y1="80" x2="178" y2="80" {...dash} />
          <circle cx="120" cy="80" r="3.5" fill="#16233f" />
          <text x="128" y="70" {...label}>ব্যাসার্ধ</text>
        </>
      )}
    </svg>
  );
}


function CountField({ id, label, value, set }: {
  id: string; label: string; value: string; set: (v: string) => void;
}) {
  return (
    <div>
      <label className="rd-tools-label" htmlFor={id}>{label}</label>
      <input id={id} className="rd-tools-input" type="number" min="0" step="1"
        value={value} onChange={(e) => set(e.target.value)} />
    </div>
  );
}

function YesNoField({ id, label, value, set }: {
  id: string; label: string; value: boolean; set: (v: boolean) => void;
}) {
  return (
    <div>
      <label className="rd-tools-label" htmlFor={id}>{label}</label>
      <select id={id} className="rd-tools-select" value={value ? "1" : "0"}
        onChange={(e) => set(e.target.value === "1")}>
        <option value="1">হ্যাঁ</option>
        <option value="0">না</option>
      </select>
    </div>
  );
}

/** Pie chart of heir shares with legend (conic-gradient, no deps). */
function FaraizPie({ rows, light = false }: { rows: FaraizReportRow[]; light?: boolean }) {
  if (!rows.length) return null;
  let acc = 0;
  const stops = rows.map((r, i) => {
    const from = acc * 100;
    acc += r.share;
    return `${PIE_COLORS[i % PIE_COLORS.length]} ${from}% ${acc * 100}%`;
  });
  return (
    <div className={`rd-tools-pie${light ? " rd-tools-pie-light" : ""}`}>
      <div className="rd-tools-pie-chart" role="img" aria-label="ওয়ারিশদের অংশের পাই চার্ট"
        style={{ background: `conic-gradient(${stops.join(", ")})` }} />
      <ul className="rd-tools-pie-legend">
        {rows.map((r, i) => (
          <li key={r.key}>
            <span style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
            {r.label.split(":")[0]} — {bn(r.percent)}%
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Tools() {
  const { i18n } = useTranslation();
  const isBn = i18n.language?.startsWith("bn");
  const { hash } = useLocation();
  const panelRef = useRef<HTMLDivElement>(null);

  const initialTool = (hash.replace("#", "") || "land") as ToolId;
  const [tool, setTool] = useState<ToolId>(
    TOOLS.some((t) => t.id === initialTool) ? initialTool : "land",
  );

  useEffect(() => {
    const id = hash.replace("#", "") as ToolId;
    if (TOOLS.some((t) => t.id === id)) setTool(id);
  }, [hash]);

  const selectTool = (id: ToolId) => {
    setTool(id);
    window.history.replaceState(null, "", `#${id}`);
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* ---- 1) Land ---- */
  const [landVal, setLandVal] = useState("5");
  const [landUnit, setLandUnit] = useState<LandUnit>("katha");
  const landResult = useMemo(
    () => convertLand(num(landVal), landUnit),
    [landVal, landUnit],
  );
  const [landMode, setLandMode] = useState<"convert" | "shape">("convert");
  const [shape, setShape] = useState<ShapeId>("rectangle");
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>("ft");
  const [shapeDims, setShapeDims] = useState<Record<ShapeId, string[]>>(SHAPE_DEFAULTS);
  const shapeDef = SHAPES.find((s) => s.id === shape) ?? SHAPES[0];
  const shapeResult = useMemo(
    () =>
      shapeArea(
        shape,
        shapeDef.fields.map((_, i) => num(shapeDims[shape][i] ?? "")),
        lengthUnit,
      ),
    [shape, shapeDef, shapeDims, lengthUnit],
  );

  /* ---- 2) Faraiz ---- */
  const [totalLand, setTotalLand] = useState("100");
  const [totalLandUnit, setTotalLandUnit] = useState<FaraizLandUnit>("shotangsho");
  const [estate, setEstate] = useState("");
  const [goldVori, setGoldVori] = useState("");
  const [silverVori, setSilverVori] = useState("");
  const [deceased, setDeceased] = useState<"male" | "female">("male");
  const [spouse, setSpouse] = useState(true);
  const [wives, setWives] = useState("1");
  const [sons, setSons] = useState("1");
  const [daughters, setDaughters] = useState("2");
  const [father, setFather] = useState(true);
  const [mother, setMother] = useState(true);
  const [grandfather, setGrandfather] = useState(false);
  const [paternalGrandmother, setPaternalGrandmother] = useState(false);
  const [maternalGrandmother, setMaternalGrandmother] = useState(false);
  const [fullBrothers, setFullBrothers] = useState("0");
  const [fullSisters, setFullSisters] = useState("0");
  const [paternalBrothers, setPaternalBrothers] = useState("0");
  const [paternalSisters, setPaternalSisters] = useState("0");
  const [maternalSiblings, setMaternalSiblings] = useState("0");
  const [branches, setBranches] = useState<
    { type: "son" | "daughter"; grandsons: string; granddaughters: string }[]
  >([]);
  const updateBranch = (
    i: number,
    patch: Partial<{ type: "son" | "daughter"; grandsons: string; granddaughters: string }>,
  ) => setBranches(branches.map((b, j) => (j === i ? { ...b, ...patch } : b)));

  const faraiz = useMemo(() => {
    const cnt = (v: string) => Math.max(0, Math.floor(num(v)));
    const branchList: FaraizBranch[] = branches.map((b) => ({
      type: b.type,
      grandsons: cnt(b.grandsons),
      granddaughters: cnt(b.granddaughters),
    }));
    const totalShot = num(totalLand) * LAND_TO_SHOTANGSHO[totalLandUnit];
    const amt = num(estate);
    const gold = num(goldVori);
    const silver = num(silverVori);
    const report = faraizCalculate(
      {
        deceased, spouse,
        wives: deceased === "male" && spouse ? Math.max(1, cnt(wives)) : undefined,
        sons: cnt(sons), daughters: cnt(daughters), father, mother,
        grandfather, paternalGrandmother, maternalGrandmother,
        fullBrothers: cnt(fullBrothers), fullSisters: cnt(fullSisters),
        paternalBrothers: cnt(paternalBrothers),
        paternalSisters: cnt(paternalSisters),
        maternalSiblings: cnt(maternalSiblings),
        branches: branchList,
      },
      { landShotangsho: totalShot, goldVori: gold, silverVori: silver, money: amt },
    );
    const unitLabel =
      totalLandUnit === "shotangsho" ? "শতাংশ / শতক"
      : totalLandUnit === "katha" ? "কাঠা"
      : totalLandUnit === "bigha" ? "বিঘা" : "একর";
    const heirs = [
      spouse ? (deceased === "male" ? `স্ত্রী ${bn(Math.max(1, cnt(wives)), 0)}` : "স্বামী") : "",
      father ? "পিতা" : "", mother ? "মাতা" : "",
      grandfather ? "দাদা" : "",
      paternalGrandmother ? "দাদি" : "",
      maternalGrandmother ? "নানি" : "",
      cnt(sons) ? `ছেলে ${bn(cnt(sons), 0)}` : "",
      cnt(daughters) ? `মেয়ে ${bn(cnt(daughters), 0)}` : "",
      cnt(fullBrothers) ? `আপন ভাই ${bn(cnt(fullBrothers), 0)}` : "",
      cnt(fullSisters) ? `আপন বোন ${bn(cnt(fullSisters), 0)}` : "",
      cnt(paternalBrothers) ? `বৈমাত্রেয় ভাই ${bn(cnt(paternalBrothers), 0)}` : "",
      cnt(paternalSisters) ? `বৈমাত্রেয় বোন ${bn(cnt(paternalSisters), 0)}` : "",
      cnt(maternalSiblings) ? `বৈপিত্রেয় ভাই-বোন ${bn(cnt(maternalSiblings), 0)}` : "",
      ...branchList.map((b, i) =>
        `মৃত ${b.type === "son" ? "ছেলে" : "মেয়ে"}র শাখা ${bn(i + 1, 0)} (নাতি ${bn(b.grandsons, 0)}, নাতনি ${bn(b.granddaughters, 0)})`),
    ].filter(Boolean).join(", ");
    const now = new Date();
    const meta: FaraizReportMeta = {
      dateLabel: fmtDate(now),
      deceasedLabel: deceased === "male" ? "পুরুষ" : "নারী",
      heirsLabel: heirs || "—",
      totalLandLabel: `${bn(num(totalLand), 3)} ${unitLabel}`,
      fileDate: isoDate(now),
    };
    return { totalShot, amt, gold, silver, report, meta };
  }, [deceased, spouse, wives, sons, daughters, father, mother, grandfather,
      paternalGrandmother, maternalGrandmother, fullBrothers, fullSisters,
      paternalBrothers, paternalSisters, maternalSiblings, branches,
      totalLand, totalLandUnit, estate, goldVori, silverVori]);

  /* ---- 3) NI Act ---- */
  const [chequeDate, setChequeDate] = useState(() =>
    isoDate(new Date(Date.now() - 40 * 86400000)),
  );
  const [dishonourDate, setDishonourDate] = useState(() =>
    isoDate(new Date(Date.now() - 5 * 86400000)),
  );
  const [noticeReceipt, setNoticeReceipt] = useState("");
  const ni = useMemo(() => {
    if (!chequeDate || !dishonourDate) return null;
    return niDeadlines(
      new Date(chequeDate + "T00:00:00"),
      new Date(dishonourDate + "T00:00:00"),
      noticeReceipt ? new Date(noticeReceipt + "T00:00:00") : null,
    );
  }, [chequeDate, dishonourDate, noticeReceipt]);

  /* ---- 4) Marriage / divorce registration fee ---- */
  const [feeMode, setFeeMode] = useState<"marriage" | "divorce">("marriage");
  const [denmohor, setDenmohor] = useState("300000");
  const [kaziDistance, setKaziDistance] = useState("5");
  const marriage = useMemo(
    () => marriageCost(num(denmohor), num(kaziDistance)),
    [denmohor, kaziDistance],
  );
  const divorce = useMemo(() => divorceCost(num(kaziDistance)), [kaziDistance]);

  const active = TOOLS.find((t) => t.id === tool) ?? TOOLS[0];
  const ActiveIcon = active.icon;

  return (
    <section className={`rd-page bg-[#f7f5ef] ${isBn ? "font-bengali" : "font-english"}`} lang="bn">
      <SEO
        title="আইনি টুলস হাব — জমি পরিমাপ, ফারায়েজ, NI Act, বিবাহ ও তালাক নিবন্ধন ফি | Adv Prince"
        description="ফ্রি আইনি ক্যালকুলেটর: জমির পরিমাপ রূপান্তর (শতাংশ, কাঠা, বিঘা, একর), ফারায়েজ অনুযায়ী উত্তরাধিকারের অংশ ও জমির হিসাব, চেক ডিজঅনার (NI Act) মামলার সময়সীমা এবং দেনমোহর, যাতায়াত ও বিবিধসহ বিবাহ ও তালাক নিবন্ধন ফি।"
        image=""
        url="https://www.advprince.com/tools"
      />

      {/* ---------- Banner ---------- */}
      <div className="rd-banner relative overflow-hidden bg-[#0b1220] pb-16 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_400px_at_85%_0%,rgba(219,182,113,0.22),transparent_60%)]" />
        <div className="rd-wrap relative text-center">
          <nav className="rd-crumb mb-4 text-sm text-white/70">
            <Link to="/" className="transition hover:text-[#dbb671]">
              হোম
            </Link>
            <span className="mx-2">/</span>
            <b className="font-semibold text-[#dbb671]">আইনি টুলস</b>
          </nav>
          <p className="text-sm font-bold tracking-[0.2em] text-[#dbb671]">
            ADVPRINCE.COM • ফ্রি আইনি টুলস
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold leading-snug md:text-6xl md:leading-snug">
            আইনি হিসাব এখন <span className="text-[#dbb671]">সহজ ও দ্রুত</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
            জমির পরিমাপ, ফারায়েজের অংশ, চেক ডিজঅনারের সময়সীমা ও বিবাহ-তালাক নিবন্ধন ফি —
            চারটি প্রয়োজনীয় ক্যালকুলেটর এক জায়গায়।
          </p>
        </div>
      </div>

      <div className="rd-wrap pb-16">
        {/* ---------- Tool cards ---------- */}
        <div className="rd-tools-cards" role="tablist" aria-label="আইনি টুলস">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tool === t.id}
                className={`rd-tools-card ${tool === t.id ? "rd-tools-on" : ""}`}
                onClick={() => selectTool(t.id)}
              >
                <Icon className="rd-tools-icon" size={34} aria-hidden="true" />
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </button>
            );
          })}
        </div>

        {/* ---------- Active panel ---------- */}
        <div className="rd-tools-panel" ref={panelRef}>
          <h2>
            <ActiveIcon className="rd-tools-icon" size={30} aria-hidden="true" />
            {tool === "land" && "জমি পরিমাপ ক্যালকুলেটর"}
            {tool === "faraez" && (
              <>
                ফারায়েজ ক্যালকুলেটর <small>(হানাফি, সরলীকৃত)</small>
              </>
            )}
            {tool === "ni" && "NI Act — চেক ডিজঅনার সময়সীমা"}
            {tool === "marriage" && "বিবাহ ও তালাক নিবন্ধন ফি ক্যালকুলেটর"}
          </h2>

          {tool === "land" && (
            <>
              <div className="rd-tools-modes" role="tablist" aria-label="জমি হিসাবের ধরন">
                <button
                  type="button"
                  role="tab"
                  aria-selected={landMode === "convert"}
                  className={landMode === "convert" ? "rd-tools-mode-on" : ""}
                  onClick={() => setLandMode("convert")}
                >
                  একক রূপান্তর
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={landMode === "shape"}
                  className={landMode === "shape" ? "rd-tools-mode-on" : ""}
                  onClick={() => setLandMode("shape")}
                >
                  আকৃতি অনুযায়ী ক্ষেত্রফল
                </button>
              </div>

              {landMode === "convert" ? (
                <div className="rd-tools-grid">
                  <div>
                    <label className="rd-tools-label" htmlFor="landVal">পরিমাণ</label>
                    <input
                      id="landVal"
                      className="rd-tools-input"
                      type="number"
                      min="0"
                      step="any"
                      value={landVal}
                      onChange={(e) => setLandVal(e.target.value)}
                    />
                    <label className="rd-tools-label" htmlFor="landUnit">একক</label>
                    <select
                      id="landUnit"
                      className="rd-tools-select"
                      value={landUnit}
                      onChange={(e) => setLandUnit(e.target.value as LandUnit)}
                    >
                      {LAND_UNIT_ORDER.map((u) => (
                        <option key={u} value={u}>
                          {LAND_UNITS[u].label}
                        </option>
                      ))}
                    </select>
                    <div className="rd-tools-note">
                      ভিত্তি: ১ কাঠা = ৭২০ বর্গফুট, ১ বিঘা = ২০ কাঠা = ১৪,৪০০ বর্গফুট ≈ ৩৩.০৬
                      শতাংশ, ১ একর = ১০০ শতাংশ = ৪৩,৫৬০ বর্গফুট, ১ হেক্টর = ২.৪৭১ একর।
                      কাঠা/বিঘার মাপ এলাকাভেদে ভিন্ন হতে পারে — দলিল/খতিয়ানের শতাংশই চূড়ান্ত।
                    </div>
                  </div>
                  <div className="rd-tools-result">
                    <h3>রূপান্তরের ফলাফল</h3>
                    <table>
                      <tbody>
                        {LAND_UNIT_ORDER.map((u) => (
                          <tr key={u}>
                            <td>{LAND_UNITS[u].label}</td>
                            <td>
                              <b>{bn(landResult[u])}</b>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="rd-tools-grid">
                  <div>
                    <div className="rd-tools-row">
                      <div>
                        <label className="rd-tools-label" htmlFor="shape">জমির আকৃতি</label>
                        <select
                          id="shape"
                          className="rd-tools-select"
                          value={shape}
                          onChange={(e) => setShape(e.target.value as ShapeId)}
                        >
                          {SHAPES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="rd-tools-label" htmlFor="lengthUnit">মাপের একক</label>
                        <select
                          id="lengthUnit"
                          className="rd-tools-select"
                          value={lengthUnit}
                          onChange={(e) => setLengthUnit(e.target.value as LengthUnit)}
                        >
                          <option value="ft">ফুট</option>
                          <option value="m">মিটার</option>
                        </select>
                      </div>
                    </div>
                    <ShapeDiagram shape={shape} />
                    <div className="rd-tools-row">
                      {shapeDef.fields.map((field, i) => (
                        <div key={field}>
                          <label className="rd-tools-label" htmlFor={`dim-${i}`}>
                            {field} ({lengthUnit === "ft" ? "ফুট" : "মিটার"})
                          </label>
                          <input
                            id={`dim-${i}`}
                            className="rd-tools-input"
                            type="number"
                            min="0"
                            step="any"
                            value={shapeDims[shape][i] ?? ""}
                            onChange={(e) =>
                              setShapeDims((prev) => {
                                const next = [...prev[shape]];
                                next[i] = e.target.value;
                                return { ...prev, [shape]: next };
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                    <div className="rd-tools-note">
                      {shapeDef.formula}। মাপগুলো জমির প্রকৃত মাপ অনুযায়ী দিন;
                      অনিয়মিত চতুর্ভুজে বাহুগুলো পরপর (কখ, খগ, গঘ, ঘক) ও কর্ণ কগ মাপতে হবে।
                    </div>
                  </div>
                  <div className="rd-tools-result">
                    <h3>ক্ষেত্রফল</h3>
                    {shapeResult ? (
                      <table>
                        <tbody>
                          <tr>
                            <td>বর্গফুট</td>
                            <td><b>{bn(shapeResult.sqft)}</b></td>
                          </tr>
                          <tr>
                            <td>শতাংশ / শতক</td>
                            <td><b>{bn(shapeResult.shotangsho, 3)}</b></td>
                          </tr>
                          <tr>
                            <td>কাঠা</td>
                            <td><b>{bn(shapeResult.katha, 3)}</b></td>
                          </tr>
                          <tr>
                            <td>বিঘা</td>
                            <td><b>{bn(shapeResult.bigha, 4)}</b></td>
                          </tr>
                          <tr>
                            <td>একর</td>
                            <td><b>{bn(shapeResult.acre, 4)}</b></td>
                          </tr>
                        </tbody>
                      </table>
                    ) : (
                      <p>
                        মাপগুলো ঠিকভাবে দিন — সব মাপ ধনাত্মক হতে হবে, আর ত্রিভুজের
                        ক্ষেত্রে যেকোনো দুই বাহুর যোগফল তৃতীয় বাহুর চেয়ে বড় হতে হবে।
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {tool === "faraez" && (
            <div className="rd-tools-grid">
              <div>
                <h3 className="rd-tools-subhead">সম্পত্তি (ঋণ, দাফন খরচ ও ওসিয়ত বাদে)</h3>
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="totalLand">জমির পরিমাণ</label>
                    <input id="totalLand" className="rd-tools-input" type="number" min="0" step="any"
                      value={totalLand} onChange={(e) => setTotalLand(e.target.value)} />
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="totalLandUnit">জমির একক</label>
                    <select id="totalLandUnit" className="rd-tools-select" value={totalLandUnit}
                      onChange={(e) => setTotalLandUnit(e.target.value as FaraizLandUnit)}>
                      <option value="shotangsho">শতাংশ / শতক</option>
                      <option value="katha">কাঠা</option>
                      <option value="bigha">বিঘা</option>
                      <option value="acre">একর</option>
                    </select>
                  </div>
                </div>
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="goldVori">সোনা (ভরি, ঐচ্ছিক)</label>
                    <input id="goldVori" className="rd-tools-input" type="number" min="0" step="any"
                      placeholder="যেমন: 10" value={goldVori} onChange={(e) => setGoldVori(e.target.value)} />
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="silverVori">রুপা (ভরি, ঐচ্ছিক)</label>
                    <input id="silverVori" className="rd-tools-input" type="number" min="0" step="any"
                      placeholder="যেমন: 20" value={silverVori} onChange={(e) => setSilverVori(e.target.value)} />
                  </div>
                </div>
                <label className="rd-tools-label" htmlFor="estate">টাকার পরিমাণ (টাকা, ঐচ্ছিক)</label>
                <input id="estate" className="rd-tools-input" type="number" min="0" step="any"
                  placeholder="যেমন: 2400000" value={estate} onChange={(e) => setEstate(e.target.value)} />

                <h3 className="rd-tools-subhead">ওয়ারিশ</h3>
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="deceased">মৃত ব্যক্তি</label>
                    <select id="deceased" className="rd-tools-select" value={deceased}
                      onChange={(e) => setDeceased(e.target.value as "male" | "female")}>
                      <option value="male">পুরুষ</option>
                      <option value="female">নারী</option>
                    </select>
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="spouse">
                      জীবিত {deceased === "male" ? "স্ত্রী" : "স্বামী"}
                    </label>
                    <select id="spouse" className="rd-tools-select" value={spouse ? "1" : "0"}
                      onChange={(e) => setSpouse(e.target.value === "1")}>
                      <option value="1">আছেন</option>
                      <option value="0">নেই</option>
                    </select>
                  </div>
                </div>
                {deceased === "male" && spouse && (
                  <div>
                    <label className="rd-tools-label" htmlFor="wives">স্ত্রীর সংখ্যা (সর্বোচ্চ ৪)</label>
                    <input id="wives" className="rd-tools-input" type="number" min="1" max="4"
                      value={wives} onChange={(e) => setWives(e.target.value)} />
                  </div>
                )}
                <div className="rd-tools-row">
                  <CountField id="sons" label="জীবিত ছেলের সংখ্যা" value={sons} set={setSons} />
                  <CountField id="daughters" label="জীবিত মেয়ের সংখ্যা" value={daughters} set={setDaughters} />
                </div>
                <div className="rd-tools-row">
                  <YesNoField id="father" label="পিতা জীবিত?" value={father} set={setFather} />
                  <YesNoField id="mother" label="মাতা জীবিত?" value={mother} set={setMother} />
                </div>
                <div className="rd-tools-row">
                  <YesNoField id="grandfather" label="দাদা জীবিত?" value={grandfather} set={setGrandfather} />
                  <YesNoField id="paternalGrandmother" label="দাদি জীবিত?" value={paternalGrandmother} set={setPaternalGrandmother} />
                </div>
                <div className="rd-tools-row">
                  <YesNoField id="maternalGrandmother" label="নানি জীবিত?" value={maternalGrandmother} set={setMaternalGrandmother} />
                  <CountField id="maternalSiblings" label="বৈপিত্রেয় ভাই-বোন (মায়ের দিকের)" value={maternalSiblings} set={setMaternalSiblings} />
                </div>
                <div className="rd-tools-row">
                  <CountField id="fullBrothers" label="আপন ভাইয়ের সংখ্যা" value={fullBrothers} set={setFullBrothers} />
                  <CountField id="fullSisters" label="আপন বোনের সংখ্যা" value={fullSisters} set={setFullSisters} />
                </div>
                <div className="rd-tools-row">
                  <CountField id="paternalBrothers" label="বৈমাত্রেয় ভাই (বাবার দিকের)" value={paternalBrothers} set={setPaternalBrothers} />
                  <CountField id="paternalSisters" label="বৈমাত্রেয় বোন (বাবার দিকের)" value={paternalSisters} set={setPaternalSisters} />
                </div>

                <h3 className="rd-tools-subhead">মৃত সন্তানের শাখা (MFLO ১৯৬১, ধারা ৪)</h3>
                <p className="rd-tools-hint">
                  ছেলে বা মেয়ে আগেই মারা গিয়ে থাকলে তাঁর সন্তানরা (নাতি-নাতনি) শাখা হিসেবে
                  সেই মৃত সন্তানের অংশ পাবেন। প্রতিটি মৃত সন্তানের জন্য একটি করে শাখা যোগ করুন।
                </p>
                {branches.map((b, i) => (
                  <div className="rd-tools-branch" key={i}>
                    <div className="rd-tools-row">
                      <div>
                        <label className="rd-tools-label">শাখা {bn(i + 1, 0)}: মৃত সন্তান</label>
                        <select className="rd-tools-select" value={b.type}
                          onChange={(e) => updateBranch(i, { type: e.target.value as "son" | "daughter" })}>
                          <option value="son">মৃত ছেলে</option>
                          <option value="daughter">মৃত মেয়ে</option>
                        </select>
                      </div>
                      <CountField id={`branch-gs-${i}`} label="তাঁর ছেলে (নাতি)" value={b.grandsons}
                        set={(v) => updateBranch(i, { grandsons: v })} />
                    </div>
                    <div className="rd-tools-row">
                      <CountField id={`branch-gd-${i}`} label="তাঁর মেয়ে (নাতনি)" value={b.granddaughters}
                        set={(v) => updateBranch(i, { granddaughters: v })} />
                      <div>
                        <label className="rd-tools-label">&nbsp;</label>
                        <button type="button" className="rd-tools-remove"
                          onClick={() => setBranches(branches.filter((_, j) => j !== i))}>
                          শাখা মুছুন
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="rd-tools-add"
                  onClick={() => setBranches([...branches, { type: "son", grandsons: "1", granddaughters: "0" }])}>
                  + মৃত সন্তানের শাখা যোগ করুন
                </button>

                <div className="rd-tools-note">
                  ⚠️ হানাফি মাজহাব অনুযায়ী হিসাব (দাদা পিতার স্থানে ভাই-বোনদের হজব করেন)।
                  এটি সাধারণ ধারণার জন্য, আইনি পরামর্শ নয়। এই তালিকার বাইরের আত্মীয় থাকলে
                  হিসাব বদলাতে পারে। জমির রূপান্তরে ১ কাঠা = ৭২০ বর্গফুট ধরা হয়েছে;
                  এলাকাভেদে ভিন্ন হলে দলিলের শতাংশ ব্যবহার করুন।
                </div>
              </div>

              <div className="rd-tools-result">
                <h3>অংশের হিসাব</h3>
                {faraiz.report.errors.length > 0 ? (
                  <ul className="rd-tools-errors">
                    {faraiz.report.errors.map((e) => <li key={e}>{e}</li>)}
                  </ul>
                ) : (
                  <>
                    <p>
                      মোট সম্পত্তি:{" "}
                      {[
                        faraiz.totalShot > 0 ? `${bn(faraiz.totalShot, 3)} শতাংশ জমি` : "",
                        faraiz.gold > 0 ? `${bn(faraiz.gold, 3)} ভরি সোনা` : "",
                        faraiz.silver > 0 ? `${bn(faraiz.silver, 3)} ভরি রুপা` : "",
                        faraiz.amt > 0 ? taka(faraiz.amt) : "",
                      ].filter(Boolean).join(" • ") || "শুধু অংশের হিসাব"}
                    </p>
                    <table>
                      <thead>
                        <tr>
                          <th>ওয়ারিশ</th><th>অংশ</th>
                          {faraiz.totalShot > 0 && <th>জমি (শতাংশ)</th>}
                          {faraiz.gold > 0 && <th>সোনা (ভরি)</th>}
                          {faraiz.silver > 0 && <th>রুপা (ভরি)</th>}
                          {faraiz.amt > 0 && <th>টাকা</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {faraiz.report.rows.map((r) => (
                          <tr key={r.key}>
                            <td>{r.label}</td>
                            <td>{r.fraction} ({bn(r.percent)}%)</td>
                            {faraiz.totalShot > 0 && <td>{bn(r.landShotangsho, 3)}</td>}
                            {faraiz.gold > 0 && <td>{bn(r.goldVori, 3)}</td>}
                            {faraiz.silver > 0 && <td>{bn(r.silverVori, 3)}</td>}
                            {faraiz.amt > 0 && <td>{taka(r.money || 0)}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <FaraizPie rows={faraiz.report.rows} />
                    <h4 className="rd-tools-steps-head">হিসাবের ধাপ</h4>
                    <ol className="rd-tools-steps">
                      {faraiz.report.steps.map((s, i) => <li key={i}>{s}</li>)}
                    </ol>
                    {faraiz.report.blocked.length > 0 && (
                      <>
                        <h4 className="rd-tools-steps-head">হজব (বঞ্চিত ওয়ারিশ)</h4>
                        <ul className="rd-tools-steps">
                          {faraiz.report.blocked.map((b) => <li key={b}>{b}</li>)}
                        </ul>
                      </>
                    )}
                    <div className="rd-tools-downloads">
                      <button type="button" className="rd-tools-dl"
                        onClick={() => void downloadFaraizPng(faraiz.report, faraiz.meta)}>
                        <FileImage size={18} aria-hidden="true" /> রিপোর্ট PNG ডাউনলোড
                      </button>
                      <button type="button" className="rd-tools-dl rd-tools-dl-gold"
                        onClick={() => void downloadFaraizPdf(faraiz.report, faraiz.meta)}>
                        <FileText size={18} aria-hidden="true" /> রিপোর্ট PDF ডাউনলোড
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {tool === "faraez" && faraiz.report.errors.length === 0 && (
            <div className="rd-tools-report">
              <div className="rd-tools-report-head">
                <div>
                  <b>Shamiul Islam &amp; Associates</b>
                  <span>Adv Shamiul Islam Prince • advprince.com</span>
                </div>
                <div className="rd-tools-report-addr">
                  Room B15, Nahar Complex,<br />25/1 Court House Street, Dhaka-1100
                </div>
              </div>
              <div className="rd-tools-report-title">
                <h3>ফারায়েজ বণ্টন রিপোর্ট</h3>
                <span>তারিখ: {faraiz.meta.dateLabel}</span>
              </div>
              <p className="rd-tools-report-summary">
                মৃত ব্যক্তি: {faraiz.meta.deceasedLabel} • ওয়ারিশ: {faraiz.meta.heirsLabel}
                {faraiz.totalShot > 0 && <> • জমি: {faraiz.meta.totalLandLabel} = {bn(faraiz.report.totalShotangsho, 3)} শতাংশ ({bn(faraiz.report.totalKatha, 3)} কাঠা)</>}
                {faraiz.gold > 0 && <> • সোনা: {bn(faraiz.gold, 3)} ভরি</>}
                {faraiz.silver > 0 && <> • রুপা: {bn(faraiz.silver, 3)} ভরি</>}
                {faraiz.amt > 0 && <> • টাকা: {taka(faraiz.amt)}</>}
              </p>
              <div className="rd-tools-report-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>ওয়ারিশ</th><th>অংশ</th><th>শতকরা</th>
                      {faraiz.totalShot > 0 && <th>জমি (শতাংশ)</th>}
                      {faraiz.gold > 0 && <th>সোনা (ভরি)</th>}
                      {faraiz.silver > 0 && <th>রুপা (ভরি)</th>}
                      {faraiz.amt > 0 && <th>টাকা</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {faraiz.report.rows.map((r) => (
                      <tr key={r.key}>
                        <td>
                          {r.label}
                          {r.detail ? (
                            <small>{r.detail}</small>
                          ) : r.count > 1 ? (
                            <small>
                              প্রত্যেকে {bn(r.shareEach * 100)}%
                              {faraiz.totalShot > 0 && <> • {bn(r.landShotangshoEach, 3)} শতাংশ</>}
                              {faraiz.gold > 0 && <> • {bn(r.goldVoriEach, 3)} ভরি সোনা</>}
                              {faraiz.silver > 0 && <> • {bn(r.silverVoriEach, 3)} ভরি রুপা</>}
                              {faraiz.amt > 0 && r.moneyEach ? <> • {taka(r.moneyEach)}</> : null}
                            </small>
                          ) : null}
                        </td>
                        <td>{r.fraction}</td>
                        <td>{bn(r.percent)}%</td>
                        {faraiz.totalShot > 0 && (
                          <td>{bn(r.landShotangsho, 3)}<small>({bn(r.landKatha, 3)} কাঠা)</small></td>
                        )}
                        {faraiz.gold > 0 && <td>{bn(r.goldVori, 3)}</td>}
                        {faraiz.silver > 0 && <td>{bn(r.silverVori, 3)}</td>}
                        {faraiz.amt > 0 && <td>{taka(r.money || 0)}</td>}
                      </tr>
                    ))}
                    <tr className="rd-tools-report-total">
                      <td>মোট</td>
                      <td>{faraiz.report.allocated >= 0.999999 ? "১" : "—"}</td>
                      <td>{bn(faraiz.report.allocated * 100)}%</td>
                      {faraiz.totalShot > 0 && <td>{bn(faraiz.report.totalShotangsho * faraiz.report.allocated, 3)}</td>}
                      {faraiz.gold > 0 && <td>{bn(faraiz.gold * faraiz.report.allocated, 3)}</td>}
                      {faraiz.silver > 0 && <td>{bn(faraiz.silver * faraiz.report.allocated, 3)}</td>}
                      {faraiz.amt > 0 && <td>{taka(faraiz.amt * faraiz.report.allocated)}</td>}
                    </tr>
                  </tbody>
                </table>
              </div>
              <FaraizPie rows={faraiz.report.rows} light />
              <h4>হিসাবের ধাপ</h4>
              <ol className="rd-tools-report-steps">
                {faraiz.report.steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
              <h4>অংশের নিয়ম ও ব্যাখ্যা</h4>
              <ul>
                {faraiz.report.rows.map((r) => (
                  <li key={r.key}><b>{r.label}:</b> {r.rule}</li>
                ))}
              </ul>
              {faraiz.report.note && <p className="rd-tools-report-note">{faraiz.report.note}</p>}
              <p className="rd-tools-report-disclaimer">{FARAIZ_DISCLAIMER}</p>
              <div className="rd-tools-signature">
                <span>advprince.com-এর ফ্রি আইনি টুলস থেকে তৈরি</span>
                <div>
                  <b>Adv Shamiul Islam Prince</b>
                  <small>Shamiul Islam &amp; Associates</small>
                </div>
              </div>
            </div>
          )}

          {tool === "ni" && (
            <div className="rd-tools-grid">
              <div>
                <label className="rd-tools-label" htmlFor="chequeDate">চেকের তারিখ</label>
                <input
                  id="chequeDate"
                  className="rd-tools-input"
                  type="date"
                  value={chequeDate}
                  onChange={(e) => setChequeDate(e.target.value)}
                />
                <label className="rd-tools-label" htmlFor="dishonourDate">
                  ব্যাংক থেকে ডিজঅনারের খবর পাওয়ার তারিখ
                </label>
                <input
                  id="dishonourDate"
                  className="rd-tools-input"
                  type="date"
                  value={dishonourDate}
                  onChange={(e) => setDishonourDate(e.target.value)}
                />
                <label className="rd-tools-label" htmlFor="noticeReceipt">
                  নোটিশ প্রাপ্তির তারিখ (জানা থাকলে)
                </label>
                <input
                  id="noticeReceipt"
                  className="rd-tools-input"
                  type="date"
                  value={noticeReceipt}
                  onChange={(e) => setNoticeReceipt(e.target.value)}
                />
                <div className="rd-tools-note">
                  Negotiable Instruments Act 1881, ধারা ১৩৮ ও ১৪১: চেক উপস্থাপন ৬ মাসের
                  মধ্যে, নোটিশ ডিজঅনারের খবরের ৩০ দিনের মধ্যে, পরিশোধ নোটিশ প্রাপ্তির
                  ৩০ দিনের মধ্যে, মামলা এরপর ১ মাসের মধ্যে।
                </div>
              </div>
              <div className="rd-tools-result">
                {ni ? (
                  <>
                    <h3>গুরুত্বপূর্ণ ডেডলাইন</h3>
                    <div className="rd-tools-timeline">
                      <div>
                        <b>চেক উপস্থাপনের শেষ তারিখ</b>
                        <br />
                        {fmtDate(ni.presentBy)} <small>(চেকের তারিখের ৬ মাস)</small>
                      </div>
                      <div>
                        <b>লিগ্যাল নোটিশ পাঠানোর শেষ তারিখ</b>
                        <br />
                        {fmtDate(ni.noticeBy)} <small>(ডিজঅনারের খবরের ৩০ দিন)</small>
                      </div>
                      {ni.payBy && ni.fileBy ? (
                        <>
                          <div>
                            <b>টাকা পরিশোধের শেষ তারিখ</b>
                            <br />
                            {fmtDate(ni.payBy)} <small>(নোটিশ প্রাপ্তির ৩০ দিন)</small>
                          </div>
                          <div>
                            <b>মামলা দায়েরের শেষ তারিখ</b>
                            <br />
                            {fmtDate(ni.fileBy)} <small>(কারণ উদ্ভবের ১ মাসের মধ্যে)</small>
                          </div>
                        </>
                      ) : (
                        <div>
                          <b>পরের ধাপ</b>
                          <br />
                          নোটিশ প্রাপ্তির তারিখ জানলে পরিশোধ ও মামলার ডেডলাইন দেখানো হবে।
                        </div>
                      )}
                    </div>
                    <p>⚠️ শেষ দিনের অপেক্ষা না করে আগেই ব্যবস্থা নিন।</p>
                  </>
                ) : (
                  <>
                    <h3>তারিখ দিন</h3>
                    <p>চেকের তারিখ ও ডিজঅনারের খবর পাওয়ার তারিখ আবশ্যক।</p>
                  </>
                )}
              </div>
            </div>
          )}

          {tool === "marriage" && (
            <>
              <div className="rd-tools-modes" role="tablist" aria-label="নিবন্ধনের ধরন">
                <button
                  type="button"
                  role="tab"
                  aria-selected={feeMode === "marriage"}
                  className={feeMode === "marriage" ? "rd-tools-mode-on" : ""}
                  onClick={() => setFeeMode("marriage")}
                >
                  বিবাহ নিবন্ধন
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={feeMode === "divorce"}
                  className={feeMode === "divorce" ? "rd-tools-mode-on" : ""}
                  onClick={() => setFeeMode("divorce")}
                >
                  তালাক নিবন্ধন
                </button>
              </div>
              <div className="rd-tools-grid">
                <div>
                  {feeMode === "marriage" && (
                    <>
                      <label className="rd-tools-label" htmlFor="denmohor">
                        দেনমোহরের পরিমাণ (টাকা)
                      </label>
                      <input
                        id="denmohor"
                        className="rd-tools-input"
                        type="number"
                        min="0"
                        step="any"
                        value={denmohor}
                        onChange={(e) => setDenmohor(e.target.value)}
                      />
                    </>
                  )}
                  <label className="rd-tools-label" htmlFor="kaziDistance">
                    কাজির যাতায়াতের দূরত্ব (কিলোমিটার)
                  </label>
                  <input
                    id="kaziDistance"
                    className="rd-tools-input"
                    type="number"
                    min="0"
                    step="any"
                    value={kaziDistance}
                    onChange={(e) => setKaziDistance(e.target.value)}
                  />
                  <div className="rd-tools-note">
                    {feeMode === "marriage" ? (
                      <>
                        নিবন্ধন ফির সরকারি হার (Muslim Marriages and Divorces
                        (Registration) Rules 2009, ডিসেম্বর ২০২২ সংশোধনী): ৫ লাখ
                        টাকা পর্যন্ত প্রতি ১,০০০ টাকায় ১৪ টাকা, এরপর প্রতি অতিরিক্ত
                        লাখে ১০০ টাকা, সর্বনিম্ন ২০০ টাকা। ভগ্নাংশ পূর্ণ ধরা হয়।
                        এর সঙ্গে কাজির যাতায়াত প্রতি কিলোমিটারে ২৫ টাকা ও বিবিধ
                        খরচ ৫০ টাকা যোগ করা হয়েছে।
                      </>
                    ) : (
                      <>
                        তালাক নিবন্ধন ফি ১,০০০ টাকা, বিবিধ খরচ ২০০ টাকা এবং কাজির
                        যাতায়াত প্রতি কিলোমিটারে ২৫ টাকা (সর্বনিম্ন ৫০ টাকা) ধরা
                        হয়েছে। সত্যায়িত কপি (certified copy) লাগলে অতিরিক্ত ৫০০
                        টাকা — এটি মোটের মধ্যে ধরা হয়নি।
                      </>
                    )}
                    <br />
                    ⚠️ যাতায়াত ও বিবিধ খরচ এলাকা/কাজি অফিসভেদে ভিন্ন হতে পারে —
                    চূড়ান্ত অঙ্ক সংশ্লিষ্ট কাজি অফিস থেকে যাচাই করে নিন। রসিদ
                    অবশ্যই নেবেন।
                  </div>
                </div>
                <div className="rd-tools-result">
                  {feeMode === "marriage" ? (
                    <>
                      <h3>বিবাহ নিবন্ধনের মোট খরচ</h3>
                      <div className="rd-tools-big">{taka(marriage.total)}</div>
                      <table>
                        <tbody>
                          <tr>
                            <td>দেনমোহর</td>
                            <td>{taka(num(denmohor))}</td>
                          </tr>
                          <tr>
                            <td>নিবন্ধন ফি</td>
                            <td>{taka(marriage.registrationFee)}</td>
                          </tr>
                          <tr>
                            <td>
                              কাজির যাতায়াত ({bn(num(kaziDistance))} কিমি × ৳২৫)
                            </td>
                            <td>{taka(marriage.travelFee)}</td>
                          </tr>
                          <tr>
                            <td>বিবিধ খরচ</td>
                            <td>{taka(marriage.miscFee)}</td>
                          </tr>
                          <tr>
                            <td>
                              <strong>সর্বমোট</strong>
                            </td>
                            <td>
                              <strong>{taka(marriage.total)}</strong>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <p>কাজির কাছ থেকে সরকারি রসিদ ও নিকাহনামার সত্যায়িত কপি নিন।</p>
                    </>
                  ) : (
                    <>
                      <h3>তালাক নিবন্ধনের মোট খরচ</h3>
                      <div className="rd-tools-big">{taka(divorce.total)}</div>
                      <table>
                        <tbody>
                          <tr>
                            <td>তালাক নিবন্ধন ফি</td>
                            <td>{taka(divorce.registrationFee)}</td>
                          </tr>
                          <tr>
                            <td>
                              কাজির যাতায়াত ({bn(num(kaziDistance))} কিমি × ৳২৫,
                              সর্বনিম্ন ৳৫০)
                            </td>
                            <td>{taka(divorce.travelFee)}</td>
                          </tr>
                          <tr>
                            <td>বিবিধ খরচ</td>
                            <td>{taka(divorce.miscFee)}</td>
                          </tr>
                          <tr>
                            <td>
                              <strong>সর্বমোট</strong>
                            </td>
                            <td>
                              <strong>{taka(divorce.total)}</strong>
                            </td>
                          </tr>
                          <tr>
                            <td>সত্যায়িত কপি (লাগলে, মোটের বাইরে)</td>
                            <td>{taka(divorce.certifiedCopyFee)}</td>
                          </tr>
                        </tbody>
                      </table>
                      <p>
                        সত্যায়িত কপি লাগলে মোটের সঙ্গে আরও{" "}
                        {taka(divorce.certifiedCopyFee)} যোগ হবে। কাজির কাছ থেকে
                        সরকারি রসিদ নিন।
                      </p>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ---------- CTA ---------- */}
        <div className="mt-10 rounded-3xl bg-[#0b1220] px-6 py-10 text-center text-white">
          <h2 className="text-2xl font-extrabold leading-snug md:text-3xl">
            আপনার বিষয়ে সরাসরি পরামর্শ দরকার?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-white/70">
            Shamiul Islam &amp; Associates — Room B15, Nahar Complex, 25/1 Court House
            Street, Dhaka-1100
            <br />
            এই টুলগুলোর ফলাফল সাধারণ তথ্যের জন্য; নির্দিষ্ট মামলায় আইনি পরামর্শের বিকল্প নয়।
          </p>
          <a
            href="https://wa.me/8801711602369"
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-3 font-bold text-[#0b1220] transition hover:brightness-110"
          >
            <MessageCircle size={20} aria-hidden="true" />
            WhatsApp-এ পরামর্শ নিন
          </a>
        </div>
      </div>
    </section>
  );
}
