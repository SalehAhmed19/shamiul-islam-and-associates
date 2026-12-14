import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Newspaper, Pencil, Plus, Search, Send, Trash2, Undo2 } from "lucide-react";
import toast from "react-hot-toast";
import type { News } from "@/Interfaces/NewsInterface";
import { apiError, newsApi } from "./adminApi";
import {
  ConfirmDialog,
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
  inputCls,
} from "./adminUi";

type Tab = "all" | "published" | "draft";
const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "সব" },
  { key: "published", label: "প্রকাশিত" },
  { key: "draft", label: "খসড়া" },
];

export default function NewsManagement() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [toDelete, setToDelete] = useState<News | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setNews(await newsApi.listAdmin());
    } catch (err) {
      setError(apiError(err, "নিউজের তালিকা লোড করা যায়নি।"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: news.length,
      published: news.filter((n) => n.status !== "draft").length,
      draft: news.filter((n) => n.status === "draft").length,
    }),
    [news],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return news.filter((n) => {
      if (tab === "draft" && n.status !== "draft") return false;
      if (tab === "published" && n.status === "draft") return false;
      if (q && !`${n.title} ${n.author}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [news, search, tab]);

  const toggleStatus = async (item: News) => {
    if (!item._id) return;
    const next = item.status === "draft" ? "published" : "draft";
    setBusyId(item._id);
    try {
      await newsApi.update(item._id, {
        title: item.title,
        date: item.date,
        author: item.author,
        image: item.image,
        content: item.content,
        status: next,
      });
      setNews((prev) => prev.map((n) => (n._id === item._id ? { ...n, status: next } : n)));
      toast.success(next === "published" ? "নিউজ প্রকাশিত হয়েছে।" : "নিউজ খসড়ায় নেওয়া হয়েছে।");
    } catch (err) {
      toast.error(apiError(err, "অবস্থা বদলানো যায়নি।"));
    } finally {
      setBusyId(null);
    }
  };

  const doDelete = async () => {
    if (!toDelete?._id) return;
    setBusyId(toDelete._id);
    try {
      await newsApi.remove(toDelete._id);
      setNews((prev) => prev.filter((n) => n._id !== toDelete._id));
      toast.success("নিউজ মুছে ফেলা হয়েছে।");
      setToDelete(null);
    } catch (err) {
      toast.error(apiError(err, "নিউজ মোছা যায়নি।"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHead
        title="নিউজ ব্যবস্থাপনা"
        sub={`মোট ${bnNum(counts.all)}টি নিউজ · প্রকাশিত ${bnNum(counts.published)}টি · খসড়া ${bnNum(counts.draft)}টি`}
        action={
          <Link to="/dashboard/secure/admin-panel/news/new" className={btnGoldCls}>
            <Plus className="h-5 w-5" /> নতুন নিউজ
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="নিউজের অবস্থা">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-xl border px-4 py-2 font-extrabold leading-[1.6] transition ${
              tab === t.key
                ? "border-[#dbb671] bg-gradient-to-br from-[#e6c98c] to-[#dbb671] text-[#0b1220] shadow-[0_6px_16px_rgba(195,154,82,0.28)]"
                : "border-[#e2dac8] bg-white text-[#4a5872] hover:border-[#dbb671]"
            }`}
          >
            {t.label}
            <span className="ml-1.5 text-sm opacity-75">{bnNum(counts[t.key])}</span>
          </button>
        ))}
      </div>

      <label className="relative mb-5 block max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#a3abbc]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="শিরোনাম দিয়ে খুঁজুন…"
          className={`${inputCls} !rounded-full !pl-11`}
        />
      </label>

      {loading ? (
        <Loading text="নিউজ লোড হচ্ছে…" />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className={cardCls}>
          <EmptyState
            title={news.length === 0 ? "এখনো কোনো নিউজ নেই" : "এই শর্তে কোনো নিউজ পাওয়া যায়নি"}
            sub={news.length === 0 ? "প্রথম নিউজটি লিখে প্রকাশ করুন।" : "খোঁজ বা ট্যাব বদলে দেখুন।"}
            action={
              <Link to="/dashboard/secure/admin-panel/news/new" className={btnGoldCls}>
                <Plus className="h-5 w-5" /> নতুন নিউজ লিখুন
              </Link>
            }
          />
        </div>
      ) : (
        <div className={`${cardCls} overflow-x-auto p-2 sm:p-4`}>
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="border-b border-[#eee5d2] text-left text-sm text-[#98a0b3]">
                <th className="px-2 py-2.5 font-bold leading-[1.6]">ছবি</th>
                <th className="px-2 py-2.5 font-bold leading-[1.6]">শিরোনাম</th>
                <th className="px-2 py-2.5 font-bold leading-[1.6]">অবস্থা</th>
                <th className="hidden px-2 py-2.5 font-bold leading-[1.6] lg:table-cell">তারিখ</th>
                <th className="hidden px-2 py-2.5 font-bold leading-[1.6] sm:table-cell">ভিউ</th>
                <th className="px-2 py-2.5 text-right font-bold leading-[1.6]">কাজ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((n) => (
                <tr key={n._id ?? n.slug ?? n.title} className="border-b border-[#f3eddd] transition hover:bg-[#fbf7ec]">
                  <td className="px-2 py-3">
                    {n.image?.url ? (
                      <img src={n.image.url} alt="" className="h-11 w-16 rounded-[10px] object-cover" />
                    ) : (
                      <div className="grid h-11 w-16 place-items-center rounded-[10px] bg-[#e8e2d4] text-[#a87f3d]">
                        <Newspaper className="h-5 w-5" />
                      </div>
                    )}
                  </td>
                  <td className="max-w-[380px] px-2 py-3">
                    <p className="font-semibold leading-[1.6] text-[#16233d]">{n.title}</p>
                    <p className="text-[13px] leading-[1.6] text-[#98a0b3]">{n.author}</p>
                  </td>
                  <td className="px-2 py-3">
                    <StatusBadge status={n.status} />
                  </td>
                  <td className="hidden whitespace-nowrap px-2 py-3 leading-[1.6] text-[#5b6472] lg:table-cell">
                    {bnDate(n.date)}
                  </td>
                  <td className="hidden whitespace-nowrap px-2 py-3 font-bold leading-[1.6] text-[#16233d] sm:table-cell">
                    <Eye className="mr-1 inline h-4 w-4 align-[-2px] text-[#a87f3d]" />
                    {n.status === "draft" ? "—" : bnNum(n.views)}
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {n._id ? (
                        <Link to={`/dashboard/secure/admin-panel/news/edit/${n._id}`} className={btnSmallCls}>
                          <Pencil className="h-4 w-4" />
                          {n.status === "draft" ? "লেখা চালিয়ে যান" : "সম্পাদনা"}
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        disabled={busyId === n._id}
                        onClick={() => void toggleStatus(n)}
                        className={btnSmallCls}
                      >
                        {n.status === "draft" ? (
                          <>
                            <Send className="h-4 w-4" /> প্রকাশ করুন
                          </>
                        ) : (
                          <>
                            <Undo2 className="h-4 w-4" /> খসড়ায় নিন
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === n._id}
                        onClick={() => setToDelete(n)}
                        className={`${btnSmallCls} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-700`}
                      >
                        <Trash2 className="h-4 w-4" /> মুছুন
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="নিউজটি মুছে ফেলবেন?"
        body={`"${toDelete?.title ?? ""}" — মুছে ফেললে আর ফেরত আনা যাবে না।`}
        busy={busyId === toDelete?._id}
        onConfirm={() => void doDelete()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
