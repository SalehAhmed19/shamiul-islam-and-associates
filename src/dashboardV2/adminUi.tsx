import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { uploadToCloudinary } from "@/utils/uploadToCloudinary";

/*
 * Shared admin UI (dashboard-v2) — light warm theme from the approved
 * admin demo: bg #f5f2ec, gold #dbb671 / #c49a4a, ink #0b1220,
 * line #eae2d0. Bangla rules: font-bengali (Anek Bangla) everywhere,
 * NO letter-spacing / uppercase on Bangla text (breaks conjuncts),
 * heading line-height >= 1.6.
 */

export const GOLD = "#c49a4a";

export const cardCls =
  "rounded-[20px] border border-[#eae2d0] bg-white shadow-[0_6px_22px_rgba(11,18,32,0.05)]";
export const inputCls =
  "w-full rounded-xl border border-[#e2dac8] bg-white px-3.5 py-2.5 text-[15px] leading-[1.6] text-[#16233d] outline-none transition focus:border-[#dbb671] focus:ring-4 focus:ring-[#dbb671]/20 placeholder:text-[#a3abbc]";
export const labelCls = "mb-1.5 block text-sm font-bold leading-[1.6] text-[#5b6472]";
export const btnGoldCls =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#dbb671] to-[#c39a52] px-5 py-2.5 font-extrabold leading-[1.6] text-[#0b1220] shadow-[0_8px_20px_rgba(195,154,82,0.35)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";
export const btnGhostCls =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e2dac8] bg-white px-4 py-2 font-bold leading-[1.6] text-[#33415c] transition hover:border-[#dbb671] hover:bg-[#fbf6e9] disabled:cursor-not-allowed disabled:opacity-60";
export const btnSmallCls =
  "inline-flex items-center gap-1.5 rounded-[9px] border border-[#e2dac8] bg-white px-3 py-1.5 text-sm font-semibold leading-[1.6] text-[#33415c] transition hover:border-[#dbb671] hover:bg-[#f3ead6] disabled:cursor-not-allowed disabled:opacity-60";

/** Bangla-digit number, e.g. ১,২৩৪ */
export const bnNum = (n: number | undefined | null): string =>
  (n ?? 0).toLocaleString("bn-BD");

/** Stored date strings are Date#toDateString() ("Mon Dec 14 2026") or ISO. Show Bangla. */
export function bnDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
}

export function bnDateTime(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return (
    d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" }) +
    ", " +
    d.toLocaleTimeString("bn-BD", { hour: "numeric", minute: "2-digit" })
  );
}

/** Preview slug from a (mostly Bangla) title. Backend generates the real slug. */
export function slugPreview(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PageHead({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-extrabold leading-[1.6] text-[#0b1220]">{title}</h1>
        {sub ? <p className="leading-[1.7] text-[#7a8499]">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }: { status?: string }) {
  const draft = status === "draft";
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-extrabold leading-[1.6] ${
        draft
          ? "border-[#ecd28f] bg-[#fff3d6] text-[#8a6a2f]"
          : "border-[#bfe6cc] bg-[#e7f5ec] text-[#1e7a3c]"
      }`}
    >
      {draft ? "খসড়া" : "প্রকাশিত"}
    </span>
  );
}

export function CategoryChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-full border border-[#dbb671]/60 bg-[#dbb671]/20 px-2.5 py-0.5 text-xs font-bold leading-[1.6] text-[#8a6a2f]">
      {children}
    </span>
  );
}

export function Loading({ text = "লোড হচ্ছে…" }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 font-semibold leading-[1.6] text-[#7a8499]">
      <Loader2 className="h-6 w-6 animate-spin text-[#c49a4a]" />
      {text}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-[20px] border border-red-200 bg-red-50 px-6 py-10 text-center">
      <p className="font-bold leading-[1.7] text-red-700">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className={`${btnGhostCls} mt-4`}>
          আবার চেষ্টা করুন
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="px-6 py-16 text-center">
      <p className="text-lg font-extrabold leading-[1.6] text-[#16233d]">{title}</p>
      {sub ? <p className="mt-1 leading-[1.7] text-[#7a8499]">{sub}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

/** Controlled confirm modal (delete etc.). */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "হ্যাঁ, মুছে ফেলুন",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0b1220]/50 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-[20px] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-lg font-extrabold leading-[1.6] text-[#0b1220]">{title}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="বন্ধ করুন"
            className="rounded-lg p-1 text-[#7a8499] transition hover:bg-[#f5f2ec]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="leading-[1.75] text-[#5b6472]">{body}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onCancel} disabled={busy} className={btnGhostCls}>
            বাতিল
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-[#c0392b] px-5 py-2 font-extrabold leading-[1.6] text-white transition hover:bg-[#a93226] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export type ImageValue = { url: string; public_id: string } | null;

/**
 * Thumbnail picker: click / drag-drop -> instant preview -> Cloudinary
 * upload via the existing uploadToCloudinary util.
 */
export function ThumbnailField({
  image,
  onChange,
  aspect = "aspect-video",
  emptyTitle = "থাম্বনেইল ছবি দিন",
  emptySub = "ক্লিক করুন অথবা ছবি টেনে এখানে ছাড়ুন",
}: {
  image: ImageValue;
  onChange: (img: ImageValue) => void;
  aspect?: string;
  emptyTitle?: string;
  emptySub?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("শুধু ছবির ফাইল দেওয়া যাবে।");
      return;
    }
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    try {
      const uploaded = await uploadToCloudinary(file);
      onChange(uploaded);
      toast.success("ছবি আপলোড হয়েছে।");
    } catch {
      toast.error("ছবি আপলোড হয়নি। আবার চেষ্টা করুন।");
      setPreview(null);
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localUrl);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const shown = preview ?? image?.url ?? null;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={emptyTitle}
        onClick={() => fileRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`relative cursor-pointer overflow-hidden rounded-2xl border-[1.8px] border-dashed bg-gradient-to-b from-[#fffdf7] to-[#fbf6e9] transition ${
          drag ? "border-[#b8914f] shadow-[0_10px_26px_rgba(195,154,82,0.25)]" : "border-[#d8c69a]"
        }`}
      >
        {shown ? (
          <img src={shown} alt="থাম্বনেইল" className={`${aspect} w-full object-cover`} />
        ) : (
          <div className={`${aspect} grid place-items-center p-5 text-center`}>
            <div>
              <ImagePlus className="mx-auto h-9 w-9 text-[#c49a4a]" />
              <b className="mt-2 block leading-[1.6] text-[#0b1220]">{emptyTitle}</b>
              <span className="text-sm leading-[1.6] text-[#8a93a6]">{emptySub}</span>
            </div>
          </div>
        )}
        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-white/70 font-bold text-[#8a6a2f]">
            <Loader2 className="h-5 w-5 animate-spin" /> আপলোড হচ্ছে…
          </div>
        ) : null}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {image?.url && !uploading ? (
        <div className="mt-2 flex gap-2">
          <button type="button" className={`${btnSmallCls} flex-1`} onClick={() => fileRef.current?.click()}>
            ছবি বদলান
          </button>
          <button
            type="button"
            className={`${btnSmallCls} flex-1 hover:!border-red-300 hover:!bg-red-50 hover:!text-red-700`}
            onClick={() => {
              onChange(null);
              setPreview(null);
            }}
          >
            ছবি সরান
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------- editor helpers ------------------------- */

/** Stored date (toDateString / ISO) -> <input type="date"> value. */
export function toDateInputValue(raw?: string): string {
  const d = raw ? new Date(raw) : new Date();
  if (Number.isNaN(d.getTime())) return toDateInputValue();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * <input type="date"> value -> stored string. Keeps the existing site's
 * Date#toDateString() format ("Mon Dec 14 2026") because public pages
 * render blog.date / news.date raw.
 */
export function fromDateInputValue(value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return new Date().toDateString();
  return new Date(y, m - 1, d).toDateString();
}

/** Extract a YouTube video id from watch / youtu.be / shorts / embed URLs. */
export function youtubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  return match ? match[1] : null;
}

/**
 * Use a YouTube thumbnail as the post thumbnail: fetch the image and
 * re-upload to Cloudinary so the site owns the URL. Falls back to
 * storing the i.ytimg.com URL directly if fetch/CORS/upload fails.
 * maxresdefault 404s for some videos -> hqdefault fallback.
 */
export async function youtubeThumbnailAsImage(videoId: string): Promise<NonNullable<ImageValue>> {
  const candidates = [
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      if (!blob.type.startsWith("image/") || blob.size < 1024) continue;
      const file = new File([blob], `youtube-${videoId}.jpg`, { type: blob.type });
      return await uploadToCloudinary(file);
    } catch {
      /* try next candidate, then direct-URL fallback below */
    }
  }
  return { url: candidates[0], public_id: "" };
}
