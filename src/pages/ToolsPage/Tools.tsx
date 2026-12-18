import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Map, Scale, Receipt, Heart, MessageCircle } from "lucide-react";
import SEO from "@/components/SEO";
import {
  LAND_UNITS,
  LAND_UNIT_ORDER,
  LAND_TO_SHOTANGSHO,
  convertLand,
  faraizShares,
  marriageFeeBreakdown,
  niDeadlines,
  shotangshoToKatha,
  type FaraizLandUnit,
  type LandUnit,
} from "./calculators";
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
  { id: "marriage", icon: Heart, title: "বিবাহ নিবন্ধন ফি", desc: "দেনমোহর অনুযায়ী কাজির ফি" },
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

  /* ---- 2) Faraiz ---- */
  const [totalLand, setTotalLand] = useState("100");
  const [totalLandUnit, setTotalLandUnit] = useState<FaraizLandUnit>("shotangsho");
  const [estate, setEstate] = useState("");
  const [deceased, setDeceased] = useState<"male" | "female">("male");
  const [spouse, setSpouse] = useState(true);
  const [sons, setSons] = useState("1");
  const [daughters, setDaughters] = useState("2");
  const [father, setFather] = useState(true);
  const [mother, setMother] = useState(true);

  const faraiz = useMemo(() => {
    const sonsN = Math.max(0, Math.floor(num(sons)));
    const daughtersN = Math.max(0, Math.floor(num(daughters)));
    const { shares, note } = faraizShares({
      deceased,
      spouse,
      sons: sonsN,
      daughters: daughtersN,
      father,
      mother,
    });
    const totalShot = num(totalLand) * LAND_TO_SHOTANGSHO[totalLandUnit];
    const amt = num(estate);
    const rows: { label: string; share: number }[] = [];
    const add = (label: string, share?: number) => {
      if (share) rows.push({ label, share });
    };
    add(deceased === "male" ? "স্ত্রী" : "স্বামী", shares.spouse);
    add("পিতা", shares.father);
    add("মাতা", shares.mother);
    if (sonsN) add(`ছেলে × ${bn(sonsN, 0)}${sonsN > 1 ? " (প্রত্যেকে)" : ""}`, shares.sonEach);
    if (daughtersN && sonsN)
      add(`মেয়ে × ${bn(daughtersN, 0)}${daughtersN > 1 ? " (প্রত্যেকে)" : ""}`, shares.daughterEach);
    if (daughtersN && !sonsN) add(`মেয়ে × ${bn(daughtersN, 0)} (মোট)`, shares.daughters);
    add("অবণ্টিত অবশিষ্ট", shares.unallocated);
    return { rows, note, totalShot, amt };
  }, [deceased, spouse, sons, daughters, father, mother, totalLand, totalLandUnit, estate]);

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

  /* ---- 4) Marriage fee ---- */
  const [denmohor, setDenmohor] = useState("300000");
  const fee = useMemo(() => marriageFeeBreakdown(num(denmohor)), [denmohor]);

  const active = TOOLS.find((t) => t.id === tool) ?? TOOLS[0];
  const ActiveIcon = active.icon;

  return (
    <section className={`rd-page bg-[#f7f5ef] ${isBn ? "font-bengali" : "font-english"}`} lang="bn">
      <SEO
        title="আইনি টুলস হাব — জমি পরিমাপ, ফারায়েজ, NI Act, বিবাহ নিবন্ধন ফি | Adv Prince"
        description="ফ্রি আইনি ক্যালকুলেটর: জমির পরিমাপ রূপান্তর (শতাংশ, কাঠা, বিঘা, একর), ফারায়েজ অনুযায়ী উত্তরাধিকারের অংশ ও জমির হিসাব, চেক ডিজঅনার (NI Act) মামলার সময়সীমা এবং দেনমোহর অনুযায়ী বিবাহ নিবন্ধন ফি।"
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
            জমির পরিমাপ, ফারায়েজের অংশ, চেক ডিজঅনারের সময়সীমা ও বিবাহ নিবন্ধন ফি —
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
            {tool === "marriage" && "বিবাহ নিবন্ধন ফি ক্যালকুলেটর"}
          </h2>

          {tool === "land" && (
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
          )}

          {tool === "faraez" && (
            <div className="rd-tools-grid">
              <div>
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="totalLand">মোট জমির পরিমাণ</label>
                    <input
                      id="totalLand"
                      className="rd-tools-input"
                      type="number"
                      min="0"
                      step="any"
                      value={totalLand}
                      onChange={(e) => setTotalLand(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="totalLandUnit">জমির একক</label>
                    <select
                      id="totalLandUnit"
                      className="rd-tools-select"
                      value={totalLandUnit}
                      onChange={(e) => setTotalLandUnit(e.target.value as FaraizLandUnit)}
                    >
                      <option value="shotangsho">শতাংশ / শতক</option>
                      <option value="katha">কাঠা</option>
                      <option value="bigha">বিঘা</option>
                      <option value="acre">একর</option>
                    </select>
                  </div>
                </div>
                <label className="rd-tools-label" htmlFor="estate">
                  মোট টাকার পরিমাণ (টাকা, ঐচ্ছিক) — ঋণ, দাফন খরচ ও ওসিয়ত বাদে
                </label>
                <input
                  id="estate"
                  className="rd-tools-input"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="যেমন: 2400000"
                  value={estate}
                  onChange={(e) => setEstate(e.target.value)}
                />
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="deceased">মৃত ব্যক্তি</label>
                    <select
                      id="deceased"
                      className="rd-tools-select"
                      value={deceased}
                      onChange={(e) => setDeceased(e.target.value as "male" | "female")}
                    >
                      <option value="male">পুরুষ</option>
                      <option value="female">নারী</option>
                    </select>
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="spouse">জীবিত স্ত্রী/স্বামী</label>
                    <select
                      id="spouse"
                      className="rd-tools-select"
                      value={spouse ? "1" : "0"}
                      onChange={(e) => setSpouse(e.target.value === "1")}
                    >
                      <option value="1">আছেন</option>
                      <option value="0">নেই</option>
                    </select>
                  </div>
                </div>
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="sons">ছেলের সংখ্যা</label>
                    <input
                      id="sons"
                      className="rd-tools-input"
                      type="number"
                      min="0"
                      value={sons}
                      onChange={(e) => setSons(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="daughters">মেয়ের সংখ্যা</label>
                    <input
                      id="daughters"
                      className="rd-tools-input"
                      type="number"
                      min="0"
                      value={daughters}
                      onChange={(e) => setDaughters(e.target.value)}
                    />
                  </div>
                </div>
                <div className="rd-tools-row">
                  <div>
                    <label className="rd-tools-label" htmlFor="father">পিতা জীবিত?</label>
                    <select
                      id="father"
                      className="rd-tools-select"
                      value={father ? "1" : "0"}
                      onChange={(e) => setFather(e.target.value === "1")}
                    >
                      <option value="1">হ্যাঁ</option>
                      <option value="0">না</option>
                    </select>
                  </div>
                  <div>
                    <label className="rd-tools-label" htmlFor="mother">মাতা জীবিত?</label>
                    <select
                      id="mother"
                      className="rd-tools-select"
                      value={mother ? "1" : "0"}
                      onChange={(e) => setMother(e.target.value === "1")}
                    >
                      <option value="1">হ্যাঁ</option>
                      <option value="0">না</option>
                    </select>
                  </div>
                </div>
                <div className="rd-tools-note">
                  ⚠️ এটি সাধারণ ধারণার জন্য সরলীকৃত হিসাব, আইনি পরামর্শ নয়। ভাই-বোন,
                  দাদা-দাদি, নাতি-নাতনি (Muslim Family Laws Ordinance 1961, ধারা ৪) থাকলে
                  হিসাব বদলাতে পারে। বণ্টনের আগে আইনজীবীর পরামর্শ নিন। জমির রূপান্তরে
                  ১ কাঠা = ৭২০ বর্গফুট ধরা হয়েছে (১ কাঠা ≈ ১.৬৫৩ শতাংশ); এলাকাভেদে
                  ভিন্ন হলে দলিলের শতাংশ ব্যবহার করুন।
                </div>
              </div>
              <div className="rd-tools-result">
                <h3>অংশের হিসাব</h3>
                <p>
                  মোট জমি: <b>{bn(faraiz.totalShot, 3)} শতাংশ</b> (
                  {bn(shotangshoToKatha(faraiz.totalShot), 3)} কাঠা)
                  {faraiz.amt > 0 && (
                    <>
                      {" "}• মোট টাকা: <b>{taka(faraiz.amt)}</b>
                    </>
                  )}
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>ওয়ারিশ</th>
                      <th>অংশ</th>
                      <th>জমি (শতাংশ)</th>
                      <th>জমি (কাঠা)</th>
                      {faraiz.amt > 0 && <th>টাকা</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {faraiz.rows.map((r) => {
                      const shot = faraiz.totalShot * r.share;
                      return (
                        <tr key={r.label}>
                          <td>{r.label}</td>
                          <td>{bn(r.share * 100)}%</td>
                          <td>{bn(shot, 3)} শতাংশ</td>
                          <td>{bn(shotangshoToKatha(shot), 3)} কাঠা</td>
                          {faraiz.amt > 0 && <td>{taka(faraiz.amt * r.share)}</td>}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {faraiz.note && <p>{faraiz.note}</p>}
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
            <div className="rd-tools-grid">
              <div>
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
                <div className="rd-tools-note">
                  সরকারি হার (Muslim Marriages and Divorces (Registration) Rules 2009,
                  ডিসেম্বর ২০২২ সংশোধনী): ৫ লাখ টাকা পর্যন্ত প্রতি ১,০০০ টাকায় ১৪ টাকা,
                  এরপর প্রতি অতিরিক্ত লাখে ১০০ টাকা, সর্বনিম্ন ২০০ টাকা। ভগ্নাংশ পূর্ণ
                  ধরা হয়। রসিদ অবশ্যই নেবেন।
                </div>
              </div>
              <div className="rd-tools-result">
                <h3>নিবন্ধন ফি</h3>
                <div className="rd-tools-big">{taka(fee.total)}</div>
                <table>
                  <tbody>
                    <tr>
                      <td>দেনমোহর</td>
                      <td>{taka(num(denmohor))}</td>
                    </tr>
                    <tr>
                      <td>৫ লাখ পর্যন্ত অংশের ফি</td>
                      <td>{taka(fee.firstPart)}</td>
                    </tr>
                    {fee.extraPart > 0 && (
                      <tr>
                        <td>অতিরিক্ত অংশের ফি</td>
                        <td>{taka(fee.extraPart)}</td>
                      </tr>
                    )}
                    <tr>
                      <td>সর্বনিম্ন ফি</td>
                      <td>৳২০০</td>
                    </tr>
                  </tbody>
                </table>
                <p>কাজির কাছ থেকে সরকারি রসিদ ও নিকাহনামার সত্যায়িত কপি নিন।</p>
              </div>
            </div>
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
