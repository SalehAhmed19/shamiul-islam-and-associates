import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, Save, Send } from "lucide-react";
import toast from "react-hot-toast";
import TipTap from "@/components/ui/TextEditor/TipTap";
import type { ContentStatus } from "@/Interfaces/blogsInterface";
import { apiError, newsApi, type NewsPayload } from "./adminApi";
import {
  ErrorBox,
  Loading,
  PageHead,
  StatusBadge,
  ThumbnailField,
  bnDateTime,
  btnGhostCls,
  btnGoldCls,
  cardCls,
  fromDateInputValue,
  inputCls,
  labelCls,
  slugPreview,
  toDateInputValue,
  type ImageValue,
} from "./adminUi";

/*
 * NewsEditor — create (/dashboard/secure/admin-panel/news/new) + edit
 * (/dashboard/secure/admin-panel/news/edit/:id). Same flow as BlogEditor minus
 * category / relatedVideoLink / YouTube thumbnail. Reuses the
 * existing TipTap editor (description + onChange props).
 */

const DEFAULT_AUTHOR = "অ্যাড. সামিউল ইসলাম প্রিন্স";

export default function NewsEditor() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  const [id, setId] = useState<string | null>(routeId ?? null);
  const [loading, setLoading] = useState(!!routeId);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState(DEFAULT_AUTHOR);
  const [dateInput, setDateInput] = useState(toDateInputValue());
  const [content, setContent] = useState("");
  const [image, setImage] = useState<ImageValue>(null);
  const [status, setStatus] = useState<ContentStatus>("draft");
  const [slug, setSlug] = useState("");

  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const savedSnapshot = useRef<string | null>(null);
  const savingRef = useRef(false);

  const payload = useCallback(
    (nextStatus: ContentStatus): NewsPayload => ({
      title: title.trim(),
      date: fromDateInputValue(dateInput),
      author: author.trim(),
      image,
      content,
      status: nextStatus,
    }),
    [title, dateInput, author, image, content],
  );

  /* Load existing item for edit mode */
  useEffect(() => {
    if (!routeId) return;
    let cancelled = false;
    (async () => {
      try {
        const item = await newsApi.getAdmin(routeId);
        if (cancelled) return;
        setTitle(item.title ?? "");
        setAuthor(item.author || DEFAULT_AUTHOR);
        setDateInput(toDateInputValue(item.date));
        setContent(item.content ?? "");
        setImage(item.image ?? null);
        setStatus(item.status === "draft" ? "draft" : "published");
        setSlug(item.slug ?? "");
        setLastSaved(item.updatedAt ?? null);
        savedSnapshot.current = JSON.stringify({
          title: (item.title ?? "").trim(),
          date: fromDateInputValue(toDateInputValue(item.date)),
          author: (item.author || DEFAULT_AUTHOR).trim(),
          image: item.image ?? null,
          content: item.content ?? "",
          status: item.status === "draft" ? "draft" : "published",
        } satisfies NewsPayload);
      } catch (err) {
        if (!cancelled) setLoadError(apiError(err, "নিউজটি লোড করা যায়নি।"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [routeId]);

  const save = useCallback(
    async (nextStatus: ContentStatus, opts: { silent?: boolean } = {}): Promise<boolean> => {
      if (!title.trim()) {
        if (!opts.silent) toast.error("নিউজের শিরোনাম দিন।");
        return false;
      }
      if (savingRef.current) return false;
      savingRef.current = true;
      setSaving(true);
      const body = payload(nextStatus);
      try {
        const saved = id ? await newsApi.update(id, body) : await newsApi.create(body);
        const savedId = saved?._id ?? id;
        if (savedId && savedId !== id) {
          setId(savedId);
          // Update URL to the edit route without remounting the editor.
          window.history.replaceState(null, "", `/dashboard/secure/admin-panel/news/edit/${savedId}`);
        }
        if (saved?.slug) setSlug(saved.slug);
        setStatus(nextStatus);
        setLastSaved(new Date().toISOString());
        savedSnapshot.current = JSON.stringify(body);
        if (!opts.silent) {
          toast.success(
            nextStatus === "published" ? "নিউজ প্রকাশিত হয়েছে।" : "খসড়া সেভ হয়েছে।",
          );
        }
        return true;
      } catch (err) {
        toast.error(apiError(err, "সেভ করা যায়নি। আবার চেষ্টা করুন।"));
        return false;
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [id, payload, title],
  );

  /* Autosave: 3s after the last change, only after the first save. */
  const currentSnapshot = useMemo(
    () => JSON.stringify(payload(status)),
    [payload, status],
  );
  const dirty = savedSnapshot.current !== null && currentSnapshot !== savedSnapshot.current;

  useEffect(() => {
    if (!id || !dirty || saving) return;
    const t = window.setTimeout(() => void save(status, { silent: true }), 3000);
    return () => window.clearTimeout(t);
  }, [id, dirty, saving, currentSnapshot, save, status]);

  const publish = async () => {
    if (await save("published")) navigate("/dashboard/secure/admin-panel/news");
  };

  if (loading) return <Loading text="নিউজ লোড হচ্ছে…" />;
  if (loadError)
    return (
      <div>
        <ErrorBox message={loadError} onRetry={() => window.location.reload()} />
        <Link to="/dashboard/secure/admin-panel/news" className={`${btnGhostCls} mt-4`}>
          <ArrowLeft className="h-4 w-4" /> নিউজের তালিকায় ফিরুন
        </Link>
      </div>
    );

  const shownSlug = slug || slugPreview(title);

  return (
    <div>
      <PageHead
        title={id ? "নিউজ সম্পাদনা" : "নতুন নিউজ লিখুন"}
        sub="লিখুন, খসড়া সেভ করুন, তারপর প্রকাশ করুন।"
        action={
          <Link to="/dashboard/secure/admin-panel/news" className={btnGhostCls}>
            <ArrowLeft className="h-4 w-4" /> সব নিউজ
          </Link>
        }
      />

      {/* Autosave / status bar */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#eee0bd] bg-[#fbf6e9] px-4 py-3 font-semibold leading-[1.6] text-[#7a6428]">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${saving ? "animate-pulse bg-[#dbb671]" : "bg-[#2e9e57]"}`}
        />
        {saving
          ? "সেভ হচ্ছে…"
          : dirty
            ? "পরিবর্তন সেভ হয়নি — একটু পরেই নিজে নিজে সেভ হবে।"
            : lastSaved
              ? `সব সেভ আছে · শেষ সেভ: ${bnDateTime(lastSaved)}`
              : "এখনো সেভ হয়নি। প্রথমবার খসড়া সেভ করলেই এরপর নিজে নিজে সেভ হবে।"}
        <span className="ml-auto">
          <StatusBadge status={status} />
        </span>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className={`${cardCls} p-5 sm:p-6`}>
          <label className={labelCls} htmlFor="news-title">
            শিরোনাম *
          </label>
          <input
            id="news-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="নিউজের শিরোনাম লিখুন…"
            className="mb-2 w-full rounded-2xl border border-[#eae2d0] bg-white px-5 py-4 text-[22px] font-extrabold leading-[1.6] text-[#0b1220] outline-none transition focus:border-[#dbb671] focus:ring-4 focus:ring-[#dbb671]/20 placeholder:text-[#a3abbc]"
          />
          <p className="mb-5 break-all text-sm leading-[1.7] text-[#8a93a6]">
            লিংক হবে: advprince.com/news/{shownSlug || "…"}
          </p>

          <label className={labelCls}>বিস্তারিত লেখা</label>
          <div className="overflow-hidden rounded-2xl border border-[#eae2d0]">
            <TipTap description={content} onChange={setContent} />
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-5">
          <div className={`${cardCls} p-5`}>
            <h2 className="mb-4 text-base font-extrabold leading-[1.6] text-[#0b1220]">প্রকাশের তথ্য</h2>

            <div className="mb-4">
              <label className={labelCls} htmlFor="news-author">
                লেখক
              </label>
              <input
                id="news-author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="mb-4">
              <label className={labelCls} htmlFor="news-date">
                তারিখ
              </label>
              <input
                id="news-date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className={inputCls}
              />
            </div>

          </div>

          <div className={`${cardCls} p-5`}>
            <h2 className="mb-3 text-base font-extrabold leading-[1.6] text-[#0b1220]">থাম্বনেইল ছবি</h2>
            <ThumbnailField image={image} onChange={setImage} />
          </div>

          <div className={`${cardCls} p-5`}>
            <button
              type="button"
              onClick={() => void publish()}
              disabled={saving}
              className={`${btnGoldCls} w-full`}
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              {status === "published" && id ? "আপডেট প্রকাশ করুন" : "প্রকাশ করুন"}
            </button>
            <button
              type="button"
              onClick={() => void save("draft")}
              disabled={saving}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border-[1.6px] border-[#dbb671] bg-white px-5 py-2.5 font-extrabold leading-[1.6] text-[#8a6a2f] transition hover:bg-[#fbf0d3] disabled:opacity-60"
            >
              <Save className="h-5 w-5" /> খসড়া হিসেবে সেভ করুন
            </button>
            {lastSaved && !dirty && !saving ? (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-semibold leading-[1.6] text-[#1e7a3c]">
                <CheckCircle2 className="h-4 w-4" /> শেষ সেভ: {bnDateTime(lastSaved)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
