import { useCallback, useEffect, useMemo, useState } from "react";
import { Mail, MailOpen, MessageCircle, Phone, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import type { ContactMessage } from "@/Interfaces/ContactInterface";
import { apiError, contactApi } from "./adminApi";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBox,
  Loading,
  PageHead,
  bnDateTime,
  bnNum,
  btnSmallCls,
  cardCls,
} from "./adminUi";

/*
 * Messages — contact-form inbox. Opening a message marks it read
 * (PATCH /contact/:id/read). WhatsApp reply via wa.me when a phone
 * number is present.
 */

/** Normalize a Bangladeshi phone number for wa.me (8801XXXXXXXXX). */
function waNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  if (digits.startsWith("1") && digits.length === 10) return `880${digits}`;
  return digits.length >= 10 ? digits : null;
}

export default function Messages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMessages(await contactApi.list());
    } catch (err) {
      setError(apiError(err, "মেসেজ লোড করা যায়নি।"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const unread = useMemo(() => messages.filter((m) => m.status === "new").length, [messages]);
  const selected = messages.find((m) => m._id === selectedId) ?? null;

  const open = async (msg: ContactMessage) => {
    setSelectedId(msg._id);
    if (msg.status !== "new") return;
    // Optimistic: mark read locally, then tell the server.
    setMessages((prev) =>
      prev.map((m) => (m._id === msg._id ? { ...m, status: "read" as const } : m)),
    );
    try {
      await contactApi.markRead(msg._id);
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m._id === msg._id ? { ...m, status: "new" as const } : m)),
      );
      toast.error("মেসেজটি পড়া হিসেবে চিহ্নিত করা যায়নি।");
    }
  };

  const doDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      await contactApi.remove(toDelete._id);
      setMessages((prev) => prev.filter((m) => m._id !== toDelete._id));
      if (selectedId === toDelete._id) setSelectedId(null);
      toast.success("মেসেজ মুছে ফেলা হয়েছে।");
      setToDelete(null);
    } catch (err) {
      toast.error(apiError(err, "মেসেজ মোছা যায়নি।"));
    } finally {
      setBusy(false);
    }
  };

  const wa = selected ? waNumber(selected.phone ?? "") : null;
  const waText = selected
    ? encodeURIComponent(
        `আসসালামু আলাইকুম ${selected.name}, advprince.com থেকে আপনার মেসেজ ("${selected.subject}") পেয়েছি। ধন্যবাদ।`,
      )
    : "";

  return (
    <div>
      <PageHead
        title="মেসেজ"
        sub={
          unread > 0
            ? `${bnNum(unread)}টি নতুন মেসেজ পড়া বাকি আছে।`
            : "ওয়েবসাইটের Contact ফর্ম থেকে আসা মেসেজ এখানে দেখা যাবে।"
        }
      />

      {loading ? (
        <Loading text="মেসেজ লোড হচ্ছে…" />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : messages.length === 0 ? (
        <div className={cardCls}>
          <EmptyState
            title="এখনো কোনো মেসেজ আসেনি"
            sub="কেউ Contact ফর্ম পূরণ করলেই মেসেজ এখানে দেখা যাবে।"
          />
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[380px_1fr]">
          {/* Inbox list */}
          <div className={selected ? "hidden lg:block" : ""}>
            {messages.map((m) => {
              const isNew = m.status === "new";
              const active = m._id === selectedId;
              return (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => void open(m)}
                  className={`mb-2.5 w-full rounded-2xl border p-4 text-left transition hover:translate-x-0.5 hover:border-[#dbb671] ${
                    active ? "border-[#dbb671] bg-[#fbf6e9]" : "border-[#eee5d2] bg-white"
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold leading-[1.6] text-[#0b1220]">
                    {isNew ? <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#c0392b]" /> : null}
                    <span className="truncate">{m.name}</span>
                    {isNew ? (
                      <span className="ml-auto shrink-0 rounded-full bg-red-50 px-2 py-0.5 text-xs font-extrabold leading-[1.6] text-[#c0392b]">
                        নতুন
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate font-semibold leading-[1.65] text-[#33415c]">
                    {m.subject}
                  </span>
                  <span className="block truncate text-sm leading-[1.65] text-[#7a8499]">
                    {m.message}
                  </span>
                  <span className="mt-1 block text-[13px] leading-[1.6] text-[#a3abbc]">
                    {bnDateTime(m.createdAt)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail pane */}
          <div className={`${cardCls} p-5 sm:p-6 ${selected ? "" : "hidden lg:block"}`}>
            {!selected ? (
              <EmptyState title="একটি মেসেজ বাছুন" sub="বাম পাশের তালিকা থেকে মেসেজে ক্লিক করুন।" />
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`${btnSmallCls} mb-4 lg:hidden`}
                >
                  ← সব মেসেজ
                </button>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold leading-[1.6] text-[#0b1220]">
                      {selected.subject}
                    </h2>
                    <p className="leading-[1.7] text-[#7a8499]">
                      {selected.name} · {bnDateTime(selected.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold leading-[1.6] ${
                      selected.status === "new"
                        ? "border-red-200 bg-red-50 text-[#c0392b]"
                        : "border-[#bfe6cc] bg-[#e7f5ec] text-[#1e7a3c]"
                    }`}
                  >
                    {selected.status === "new" ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MailOpen className="h-4 w-4" />
                    )}
                    {selected.status === "new" ? "নতুন" : "পড়া হয়েছে"}
                  </span>
                </div>

                <dl className="mt-5 grid gap-3 rounded-2xl bg-[#fbf6e9] p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-bold leading-[1.6] text-[#7a8499]">মোবাইল</dt>
                    <dd className="font-semibold leading-[1.65] text-[#16233d]">
                      {selected.phone ? (
                        <a href={`tel:${selected.phone}`} className="hover:text-[#a87f3d]">
                          {selected.phone}
                        </a>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-bold leading-[1.6] text-[#7a8499]">ইমেইল</dt>
                    <dd className="break-all font-semibold leading-[1.65] text-[#16233d]">
                      {selected.email ? (
                        <a href={`mailto:${selected.email}`} className="hover:text-[#a87f3d]">
                          {selected.email}
                        </a>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                  {selected.service ? (
                    <div>
                      <dt className="text-sm font-bold leading-[1.6] text-[#7a8499]">বিষয় / সেবা</dt>
                      <dd className="font-semibold leading-[1.65] text-[#16233d]">{selected.service}</dd>
                    </div>
                  ) : null}
                </dl>

                <p className="mt-5 whitespace-pre-wrap leading-[1.85] text-[#33415c]">
                  {selected.message}
                </p>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-[#f3eddd] pt-5">
                  {wa ? (
                    <a
                      href={`https://wa.me/${wa}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1faa55] px-5 py-2.5 font-extrabold leading-[1.6] text-white transition hover:-translate-y-0.5"
                    >
                      <MessageCircle className="h-5 w-5" /> WhatsApp-এ উত্তর দিন
                    </a>
                  ) : null}
                  {selected.phone ? (
                    <a
                      href={`tel:${selected.phone}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#e2dac8] bg-white px-5 py-2.5 font-extrabold leading-[1.6] text-[#33415c] transition hover:border-[#dbb671] hover:bg-[#fbf6e9]"
                    >
                      <Phone className="h-5 w-5" /> কল করুন
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setToDelete(selected)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#e2dac8] bg-white px-5 py-2.5 font-extrabold leading-[1.6] text-[#c0392b] transition hover:border-red-300 hover:bg-red-50"
                  >
                    <Trash2 className="h-5 w-5" /> মুছুন
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="মেসেজটি মুছে ফেলবেন?"
        body={`"${toDelete?.subject ?? ""}" — ${toDelete?.name ?? ""}-এর মেসেজ মুছে ফেললে আর ফেরত আনা যাবে না।`}
        busy={busy}
        onConfirm={() => void doDelete()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
