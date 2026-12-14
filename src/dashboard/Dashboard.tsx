import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Eye,
  Mail,
  Newspaper,
  PenLine,
  Plus,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Blog } from "@/Interfaces/blogsInterface";
import { associateApi, blogApi, contactApi, newsApi, statsApi } from "./adminApi";
import {
  CategoryChip,
  EmptyState,
  ErrorBox,
  Loading,
  PageHead,
  StatusBadge,
  bnDate,
  bnNum,
  btnGoldCls,
  btnSmallCls,
  cardCls,
} from "./adminUi";

interface Stats {
  blogs: Blog[];
  newsCount: number;
  associatesCount: number;
  unread: number;
  visitors: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [blogsR, newsR, assocR, unreadR, visitorsR] = await Promise.allSettled([
      blogApi.listAdmin(),
      newsApi.listAdmin(),
      associateApi.list(),
      contactApi.unreadCount(),
      statsApi.visitors(),
    ]);
    if (blogsR.status === "rejected" && newsR.status === "rejected") {
      setError("তথ্য লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।");
      setLoading(false);
      return;
    }
    setStats({
      blogs: blogsR.status === "fulfilled" ? blogsR.value : [],
      newsCount: newsR.status === "fulfilled" ? newsR.value.length : 0,
      associatesCount: assocR.status === "fulfilled" ? assocR.value.length : 0,
      unread: unreadR.status === "fulfilled" ? unreadR.value : 0,
      visitors: visitorsR.status === "fulfilled" ? visitorsR.value : 0,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <Loading text="ড্যাশবোর্ড লোড হচ্ছে…" />;
  if (error || !stats) return <ErrorBox message={error ?? "তথ্য পাওয়া যায়নি।"} onRetry={load} />;

  const published = stats.blogs.filter((b) => b.status !== "draft");
  const drafts = stats.blogs.filter((b) => b.status === "draft");
  const totalViews = stats.blogs.reduce((sum, b) => sum + (b.views ?? 0), 0);
  const recent = [...stats.blogs]
    .sort((a, b) => +new Date(b.createdAt ?? b.date) - +new Date(a.createdAt ?? a.date))
    .slice(0, 5);

  const cards: { label: string; value: number; sub: string; icon: LucideIcon; to: string }[] = [
    {
      label: "মোট ব্লগ",
      value: stats.blogs.length,
      sub: `প্রকাশিত ${bnNum(published.length)}টি · খসড়া ${bnNum(drafts.length)}টি`,
      icon: BookOpen,
      to: "/dashboard/secure/admin-panel/blogs",
    },
    { label: "মোট নিউজ", value: stats.newsCount, sub: "সব নিউজ আপডেট", icon: Newspaper, to: "/dashboard/secure/admin-panel/news" },
    { label: "অ্যাসোসিয়েটস", value: stats.associatesCount, sub: "টিমের সদস্য", icon: Users, to: "/dashboard/secure/admin-panel/members" },
    {
      label: "নতুন মেসেজ",
      value: stats.unread,
      sub: stats.unread > 0 ? "পড়া বাকি আছে" : "সব পড়া হয়েছে",
      icon: Mail,
      to: "/dashboard/secure/admin-panel/messages",
    },
    { label: "ব্লগ ভিউ (মোট)", value: totalViews, sub: "সব ব্লগ মিলিয়ে", icon: Eye, to: "/dashboard/secure/admin-panel/stats" },
    { label: "মোট ভিজিটর", value: stats.visitors, sub: "ওয়েবসাইটে আসা মোট মানুষ", icon: Users, to: "/dashboard/secure/admin-panel/stats" },
  ];

  return (
    <div>
      <PageHead
        title="ড্যাশবোর্ড"
        sub="আজ ওয়েবসাইটে যা যা হচ্ছে, এক নজরে দেখুন।"
        action={
          <Link to="/dashboard/secure/admin-panel/blogs/new" className={btnGoldCls}>
            <Plus className="h-5 w-5" /> নতুন ব্লগ লিখুন
          </Link>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className={`${cardCls} p-5 transition hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(11,18,32,0.1)]`}
          >
            <div className="grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[#dbb671]/20 text-[#a87f3d]">
              <c.icon className="h-6 w-6" />
            </div>
            <div className="mt-3 text-[32px] font-extrabold leading-[1.6] text-[#0b1220]">
              {bnNum(c.value)}
            </div>
            <div className="font-semibold leading-[1.6] text-[#33415c]">{c.label}</div>
            <div className="text-sm leading-[1.6] text-[#7a8499]">{c.sub}</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/dashboard/secure/admin-panel/blogs/new" className={btnGoldCls}>
          <PenLine className="h-5 w-5" /> নতুন ব্লগ
        </Link>
        <Link to="/dashboard/secure/admin-panel/news/new" className={btnGoldCls}>
          <Newspaper className="h-5 w-5" /> নতুন নিউজ
        </Link>
        <Link to="/dashboard/secure/admin-panel/members" className={btnGoldCls}>
          <Users className="h-5 w-5" /> অ্যাসোসিয়েট যোগ করুন
        </Link>
        <Link to="/dashboard/secure/admin-panel/messages" className={btnGoldCls}>
          <Mail className="h-5 w-5" /> মেসেজ দেখুন
          {stats.unread > 0 ? ` (${bnNum(stats.unread)})` : ""}
        </Link>
      </div>

      {/* Recent blogs */}
      <section className={`${cardCls} mt-6 p-5 sm:p-6`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold leading-[1.6] text-[#0b1220]">সাম্প্রতিক ব্লগ</h2>
          <Link to="/dashboard/secure/admin-panel/blogs" className={btnSmallCls}>
            সব ব্লগ দেখুন
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState
            title="এখনো কোনো ব্লগ নেই"
            sub="প্রথম ব্লগটি লিখে প্রকাশ করুন।"
            action={
              <Link to="/dashboard/secure/admin-panel/blogs/new" className={btnGoldCls}>
                <Plus className="h-5 w-5" /> নতুন ব্লগ লিখুন
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-[#f3eddd]">
            {recent.map((b) => (
              <li key={b._id ?? b.slug ?? b.title} className="flex items-center gap-4 py-3.5">
                {b.image?.url ? (
                  <img src={b.image.url} alt="" className="h-11 w-16 shrink-0 rounded-[10px] object-cover" />
                ) : (
                  <div className="grid h-11 w-16 shrink-0 place-items-center rounded-[10px] bg-[#e8e2d4] text-[#a87f3d]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold leading-[1.6] text-[#16233d]">{b.title}</p>
                  <p className="text-sm leading-[1.6] text-[#7a8499]">
                    {bnDate(b.date)} · <Eye className="inline h-4 w-4 align-[-2px]" /> {bnNum(b.views)} ভিউ
                  </p>
                </div>
                {b.category ? (
                  <span className="hidden md:inline">
                    <CategoryChip>{b.category}</CategoryChip>
                  </span>
                ) : null}
                <StatusBadge status={b.status} />
                {b._id ? (
                  <Link to={`/dashboard/secure/admin-panel/blogs/edit/${b._id}`} className={btnSmallCls}>
                    সম্পাদনা
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
