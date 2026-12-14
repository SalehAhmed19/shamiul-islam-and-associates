import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Eye, Newspaper, Users, type LucideIcon } from "lucide-react";
import type { Blog } from "@/Interfaces/blogsInterface";
import { blogApi, newsApi, statsApi } from "./adminApi";
import {
  EmptyState,
  ErrorBox,
  Loading,
  PageHead,
  bnNum,
  cardCls,
} from "./adminUi";

/*
 * Stats — totals, top blogs by views (CSS bars), category counts,
 * published/draft split (SVG donut). No chart dependency.
 */

function BarRow({ label, value, max, to }: { label: string; value: number; max: number; to?: string }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  const inner = (
    <>
      <span className="min-w-0 truncate font-semibold leading-[1.65] text-[#16233d]">{label}</span>
      <b className="leading-[1.65] text-[#0b1220]">{bnNum(value)}</b>
      <span className="col-span-2 block h-2.5 overflow-hidden rounded-full bg-[#f0e9d8]">
        <span
          className="block h-full rounded-full bg-gradient-to-r from-[#b8914f] to-[#dbb671] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </span>
    </>
  );
  const cls = "grid grid-cols-[1fr_auto] items-baseline gap-x-3.5 gap-y-1.5 py-2 text-[15px]";
  return to ? (
    <Link to={to} className={`${cls} rounded-lg px-1 transition hover:bg-[#fbf7ec]`}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export default function Stats() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [newsCount, setNewsCount] = useState(0);
  const [visitors, setVisitors] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [blogsR, newsR, visitorsR] = await Promise.allSettled([
      blogApi.listAdmin(),
      newsApi.listAdmin(),
      statsApi.visitors(),
    ]);
    if (blogsR.status === "rejected") {
      setError("পরিসংখ্যান লোড করা যায়নি। আবার চেষ্টা করুন।");
      setLoading(false);
      return;
    }
    setBlogs(blogsR.value);
    setNewsCount(newsR.status === "fulfilled" ? newsR.value.length : 0);
    setVisitors(visitorsR.status === "fulfilled" ? visitorsR.value : 0);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const derived = useMemo(() => {
    const published = blogs.filter((b) => b.status !== "draft");
    const drafts = blogs.filter((b) => b.status === "draft");
    const totalViews = blogs.reduce((s, b) => s + (b.views ?? 0), 0);
    const top = [...published].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 8);
    const byCategory = new Map<string, number>();
    for (const b of blogs) {
      const key = b.category || "ক্যাটাগরি ছাড়া";
      byCategory.set(key, (byCategory.get(key) ?? 0) + 1);
    }
    const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
    return { published, drafts, totalViews, top, categories };
  }, [blogs]);

  if (loading) return <Loading text="পরিসংখ্যান লোড হচ্ছে…" />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const cards: { label: string; value: number; icon: LucideIcon }[] = [
    { label: "মোট ভিজিটর", value: visitors, icon: Users },
    { label: "ব্লগ ভিউ (মোট)", value: derived.totalViews, icon: Eye },
    { label: "প্রকাশিত ব্লগ", value: derived.published.length, icon: BookOpen },
    { label: "মোট নিউজ", value: newsCount, icon: Newspaper },
  ];

  const total = blogs.length;
  const pubPct = total > 0 ? derived.published.length / total : 0;
  const R = 52;
  const CIRC = 2 * Math.PI * R;

  return (
    <div>
      <PageHead title="পরিসংখ্যান" sub="ভিজিটর, ব্লগ ভিউ আর ক্যাটাগরি অনুযায়ী হিসাব।" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className={`${cardCls} p-5`}>
            <div className="grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[#dbb671]/20 text-[#a87f3d]">
              <c.icon className="h-6 w-6" />
            </div>
            <div className="mt-3 text-[32px] font-extrabold leading-[1.6] text-[#0b1220]">
              {bnNum(c.value)}
            </div>
            <div className="font-semibold leading-[1.6] text-[#33415c]">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        {/* Top blogs */}
        <section className={`${cardCls} p-5 sm:p-6`}>
          <h2 className="text-lg font-extrabold leading-[1.6] text-[#0b1220]">
            সবচেয়ে বেশি পড়া ব্লগ
          </h2>
          <p className="mb-3 text-sm leading-[1.65] text-[#8a93a6]">
            ভিউ অনুযায়ী সাজানো (শুধু প্রকাশিত ব্লগ)।
          </p>
          {derived.top.length === 0 ? (
            <EmptyState title="এখনো প্রকাশিত ব্লগ নেই" sub="ব্লগ প্রকাশ হলেই ভিউয়ের হিসাব এখানে দেখা যাবে।" />
          ) : (
            derived.top.map((b) => (
              <BarRow
                key={b._id ?? b.slug ?? b.title}
                label={b.title}
                value={b.views ?? 0}
                max={derived.top[0]?.views ?? 0}
                to={b._id ? `/dashboard/secure/admin-panel/blogs/edit/${b._id}` : undefined}
              />
            ))
          )}
        </section>

        <div className="space-y-5">
          {/* Published vs draft donut */}
          <section className={`${cardCls} p-5 sm:p-6`}>
            <h2 className="mb-4 text-lg font-extrabold leading-[1.6] text-[#0b1220]">
              প্রকাশিত বনাম খসড়া
            </h2>
            <div className="flex items-center gap-5">
              <svg viewBox="0 0 128 128" className="h-32 w-32 shrink-0 -rotate-90" role="img" aria-label={`প্রকাশিত ${bnNum(derived.published.length)}টি, খসড়া ${bnNum(derived.drafts.length)}টি`}>
                <circle cx="64" cy="64" r={R} fill="none" stroke="#f0e9d8" strokeWidth="16" />
                <circle
                  cx="64"
                  cy="64"
                  r={R}
                  fill="none"
                  stroke="#c49a4a"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={`${CIRC * pubPct} ${CIRC}`}
                />
              </svg>
              <ul className="space-y-2 font-semibold leading-[1.65] text-[#33415c]">
                <li>
                  <span className="mr-2 inline-block h-3 w-3 rounded bg-[#c49a4a]" />
                  প্রকাশিত: {bnNum(derived.published.length)}টি
                </li>
                <li>
                  <span className="mr-2 inline-block h-3 w-3 rounded bg-[#f0e9d8]" />
                  খসড়া: {bnNum(derived.drafts.length)}টি
                </li>
                <li className="text-[#7a8499]">মোট ব্লগ: {bnNum(total)}টি</li>
              </ul>
            </div>
          </section>

          {/* Category counts */}
          <section className={`${cardCls} p-5 sm:p-6`}>
            <h2 className="mb-3 text-lg font-extrabold leading-[1.6] text-[#0b1220]">
              ক্যাটাগরি অনুযায়ী ব্লগ
            </h2>
            {derived.categories.length === 0 ? (
              <p className="leading-[1.7] text-[#7a8499]">এখনো কোনো ব্লগ নেই।</p>
            ) : (
              derived.categories.map(([name, count]) => (
                <BarRow key={name} label={name} value={count} max={derived.categories[0]?.[1] ?? 0} />
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
