import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Eye, Pencil, Plus, Search, Send, Trash2, Undo2 } from "lucide-react";
import toast from "react-hot-toast";
import type { Blog } from "@/Interfaces/blogsInterface";
import { options as categoryOptions } from "@/data/blogsCategory";
import { apiError, blogApi } from "./adminApi";
import {
  CategoryChip,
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

export default function BlogsManagement() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [toDelete, setToDelete] = useState<Blog | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBlogs(await blogApi.listAdmin());
    } catch (err) {
      setError(apiError(err, "ব্লগের তালিকা লোড করা যায়নি।"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: blogs.length,
      published: blogs.filter((b) => b.status !== "draft").length,
      draft: blogs.filter((b) => b.status === "draft").length,
    }),
    [blogs],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      if (tab === "draft" && b.status !== "draft") return false;
      if (tab === "published" && b.status === "draft") return false;
      if (category && b.category !== category) return false;
      if (q && !`${b.title} ${b.author} ${b.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [blogs, search, category, tab]);

  const toggleStatus = async (blog: Blog) => {
    if (!blog._id) return;
    const next = blog.status === "draft" ? "published" : "draft";
    setBusyId(blog._id);
    try {
      await blogApi.update(blog._id, {
        title: blog.title,
        category: blog.category,
        date: blog.date,
        author: blog.author,
        image: blog.image,
        relatedVideoLink: blog.relatedVideoLink ?? "",
        content: blog.content,
        status: next,
      });
      setBlogs((prev) => prev.map((b) => (b._id === blog._id ? { ...b, status: next } : b)));
      toast.success(next === "published" ? "ব্লগ প্রকাশিত হয়েছে।" : "ব্লগ খসড়ায় নেওয়া হয়েছে।");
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
      await blogApi.remove(toDelete._id);
      setBlogs((prev) => prev.filter((b) => b._id !== toDelete._id));
      toast.success("ব্লগ মুছে ফেলা হয়েছে।");
      setToDelete(null);
    } catch (err) {
      toast.error(apiError(err, "ব্লগ মোছা যায়নি।"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHead
        title="ব্লগ ব্যবস্থাপনা"
        sub={`মোট ${bnNum(counts.all)}টি ব্লগ · প্রকাশিত ${bnNum(counts.published)}টি · খসড়া ${bnNum(counts.draft)}টি`}
        action={
          <Link to="/dashboard/secure/admin-panel/blogs/new" className={btnGoldCls}>
            <Plus className="h-5 w-5" /> নতুন ব্লগ
          </Link>
        }
      />

      {/* Status tabs */}
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="ব্লগের অবস্থা">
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

      {/* Search + category filter */}
      <div className="mb-5 flex flex-wrap gap-3">
        <label className="relative min-w-[230px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#a3abbc]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="শিরোনাম দিয়ে খুঁজুন…"
            className={`${inputCls} !rounded-full !pl-11`}
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputCls} !w-auto min-w-[200px]`}
          aria-label="ক্যাটাগরি বাছুন"
        >
          <option value="">সব ক্যাটাগরি</option>
          {categoryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading text="ব্লগ লোড হচ্ছে…" />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className={cardCls}>
          <EmptyState
            title={blogs.length === 0 ? "এখনো কোনো ব্লগ নেই" : "এই শর্তে কোনো ব্লগ পাওয়া যায়নি"}
            sub={blogs.length === 0 ? "প্রথম ব্লগটি লিখে প্রকাশ করুন।" : "খোঁজ বা ফিল্টার বদলে দেখুন।"}
            action={
              <Link to="/dashboard/secure/admin-panel/blogs/new" className={btnGoldCls}>
                <Plus className="h-5 w-5" /> নতুন ব্লগ লিখুন
              </Link>
            }
          />
        </div>
      ) : (
        <div className={`${cardCls} overflow-x-auto p-2 sm:p-4`}>
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="border-b border-[#eee5d2] text-left text-sm text-[#98a0b3]">
                <th className="px-2 py-2.5 font-bold leading-[1.6]">ছবি</th>
                <th className="px-2 py-2.5 font-bold leading-[1.6]">শিরোনাম</th>
                <th className="hidden px-2 py-2.5 font-bold leading-[1.6] md:table-cell">ক্যাটাগরি</th>
                <th className="px-2 py-2.5 font-bold leading-[1.6]">অবস্থা</th>
                <th className="hidden px-2 py-2.5 font-bold leading-[1.6] lg:table-cell">তারিখ</th>
                <th className="hidden px-2 py-2.5 font-bold leading-[1.6] sm:table-cell">ভিউ</th>
                <th className="px-2 py-2.5 text-right font-bold leading-[1.6]">কাজ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b._id ?? b.slug ?? b.title} className="border-b border-[#f3eddd] transition hover:bg-[#fbf7ec]">
                  <td className="px-2 py-3">
                    {b.image?.url ? (
                      <img src={b.image.url} alt="" className="h-11 w-16 rounded-[10px] object-cover" />
                    ) : (
                      <div className="grid h-11 w-16 place-items-center rounded-[10px] bg-[#e8e2d4] text-[#a87f3d]">
                        <BookOpen className="h-5 w-5" />
                      </div>
                    )}
                  </td>
                  <td className="max-w-[340px] px-2 py-3">
                    <p className="font-semibold leading-[1.6] text-[#16233d]">{b.title}</p>
                    <p className="text-[13px] leading-[1.6] text-[#98a0b3]">{b.author}</p>
                  </td>
                  <td className="hidden px-2 py-3 md:table-cell">
                    {b.category ? <CategoryChip>{b.category}</CategoryChip> : "—"}
                  </td>
                  <td className="px-2 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="hidden whitespace-nowrap px-2 py-3 leading-[1.6] text-[#5b6472] lg:table-cell">
                    {bnDate(b.date)}
                  </td>
                  <td className="hidden whitespace-nowrap px-2 py-3 font-bold leading-[1.6] text-[#16233d] sm:table-cell">
                    <Eye className="mr-1 inline h-4 w-4 align-[-2px] text-[#a87f3d]" />
                    {b.status === "draft" ? "—" : bnNum(b.views)}
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {b._id ? (
                        <Link to={`/dashboard/secure/admin-panel/blogs/edit/${b._id}`} className={btnSmallCls}>
                          <Pencil className="h-4 w-4" />
                          {b.status === "draft" ? "লেখা চালিয়ে যান" : "সম্পাদনা"}
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        disabled={busyId === b._id}
                        onClick={() => void toggleStatus(b)}
                        className={btnSmallCls}
                      >
                        {b.status === "draft" ? (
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
                        disabled={busyId === b._id}
                        onClick={() => setToDelete(b)}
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
        title="ব্লগটি মুছে ফেলবেন?"
        body={`"${toDelete?.title ?? ""}" — মুছে ফেললে আর ফেরত আনা যাবে না।`}
        busy={busyId === toDelete?._id}
        onConfirm={() => void doDelete()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
