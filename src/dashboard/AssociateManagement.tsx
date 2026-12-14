import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, UserRound, X } from "lucide-react";
import toast from "react-hot-toast";
import type { AssociatesInterface } from "@/Interfaces/AccociatesInterface";
import { apiError, associateApi } from "./adminApi";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBox,
  Loading,
  PageHead,
  ThumbnailField,
  bnNum,
  btnGhostCls,
  btnGoldCls,
  btnSmallCls,
  cardCls,
  inputCls,
  labelCls,
  type ImageValue,
} from "./adminUi";

/*
 * AssociateManagement — big portrait cards + add/edit modal.
 * Uses the existing associates endpoints (see adminApi.ts).
 */

interface FormState {
  id: string | null;
  name: string;
  court: string;
  position: string;
  image: ImageValue;
}

const EMPTY_FORM: FormState = { id: null, name: "", court: "", position: "", image: null };

export default function AssociateManagement() {
  const [associates, setAssociates] = useState<AssociatesInterface[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<AssociatesInterface | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAssociates(await associateApi.list());
    } catch (err) {
      setError(apiError(err, "অ্যাসোসিয়েটদের তালিকা লোড করা যায়নি।"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async () => {
    if (!form) return;
    if (!form.name.trim()) return toast.error("নাম দিন।");
    if (!form.court.trim()) return toast.error("কোর্টের নাম দিন।");
    if (!form.position.trim()) return toast.error("পদবি দিন।");
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      court: form.court.trim(),
      position: form.position.trim(),
      image: form.image,
    };
    try {
      if (form.id) {
        const updated = await associateApi.update(form.id, payload);
        setAssociates((prev) =>
          prev.map((a) => (a._id === form.id ? { ...a, ...payload, ...updated } : a)),
        );
        toast.success("তথ্য আপডেট হয়েছে।");
      } else {
        const created = await associateApi.create(payload);
        setAssociates((prev) => [...prev, created?._id ? created : { ...payload }]);
        toast.success("নতুন অ্যাসোসিয়েট যোগ হয়েছে।");
      }
      setForm(null);
    } catch (err) {
      toast.error(apiError(err, "সেভ করা যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    if (!toDelete?._id) return;
    setBusyId(toDelete._id);
    try {
      await associateApi.remove(toDelete._id);
      setAssociates((prev) => prev.filter((a) => a._id !== toDelete._id));
      toast.success("অ্যাসোসিয়েট মুছে ফেলা হয়েছে।");
      setToDelete(null);
    } catch (err) {
      toast.error(apiError(err, "মোছা যায়নি।"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHead
        title="অ্যাসোসিয়েটস"
        sub={`টিমে মোট ${bnNum(associates.length)} জন সদস্য আছেন।`}
        action={
          <button type="button" onClick={() => setForm(EMPTY_FORM)} className={btnGoldCls}>
            <Plus className="h-5 w-5" /> নতুন অ্যাসোসিয়েট
          </button>
        }
      />

      {loading ? (
        <Loading text="অ্যাসোসিয়েটস লোড হচ্ছে…" />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : associates.length === 0 ? (
        <div className={cardCls}>
          <EmptyState
            title="এখনো কোনো অ্যাসোসিয়েট নেই"
            sub="প্রথম সদস্যের তথ্য ও ছবি যোগ করুন।"
            action={
              <button type="button" onClick={() => setForm(EMPTY_FORM)} className={btnGoldCls}>
                <Plus className="h-5 w-5" /> নতুন অ্যাসোসিয়েট যোগ করুন
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {associates.map((a) => (
            <article
              key={a._id ?? a.name}
              className={`${cardCls} overflow-hidden transition hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(11,18,32,0.1)]`}
            >
              {a.image?.url ? (
                <img src={a.image.url} alt={a.name} className="aspect-[3/4] w-full object-cover" />
              ) : (
                <div className="grid aspect-[3/4] w-full place-items-center bg-[#e8e2d4] text-[#a87f3d]">
                  <UserRound className="h-16 w-16" />
                </div>
              )}
              <div className="p-4">
                <h2 className="font-extrabold leading-[1.6] text-[#0b1220]">{a.name}</h2>
                <p className="text-sm font-semibold leading-[1.65] text-[#8a6a2f]">{a.position}</p>
                <p className="text-sm leading-[1.65] text-[#7a8499]">{a.court}</p>
                <div className="mt-3 flex gap-1.5">
                  <button
                    type="button"
                    className={`${btnSmallCls} flex-1`}
                    onClick={() =>
                      setForm({
                        id: a._id ?? null,
                        name: a.name,
                        court: a.court,
                        position: a.position,
                        image: a.image ?? null,
                      })
                    }
                  >
                    <Pencil className="h-4 w-4" /> সম্পাদনা
                  </button>
                  <button
                    type="button"
                    disabled={busyId === a._id}
                    className={`${btnSmallCls} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-700`}
                    onClick={() => setToDelete(a)}
                  >
                    <Trash2 className="h-4 w-4" /> মুছুন
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / edit modal */}
      {form ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-[#0b1220]/50 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !saving && setForm(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[20px] bg-white p-6 shadow-2xl sm:rounded-[20px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 className="text-lg font-extrabold leading-[1.6] text-[#0b1220]">
                {form.id ? "অ্যাসোসিয়েট সম্পাদনা" : "নতুন অ্যাসোসিয়েট যোগ করুন"}
              </h2>
              <button
                type="button"
                aria-label="বন্ধ করুন"
                onClick={() => setForm(null)}
                className="rounded-lg p-1 text-[#7a8499] transition hover:bg-[#f5f2ec]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mx-auto mb-5 max-w-[220px]">
              <ThumbnailField
                image={form.image}
                onChange={(image) => setForm({ ...form, image })}
                aspect="aspect-[3/4]"
                emptyTitle="ছবি দিন"
                emptySub="ক্লিক করুন অথবা ছবি টেনে ছাড়ুন"
              />
            </div>

            <div className="mb-4">
              <label className={labelCls} htmlFor="assoc-name">
                নাম *
              </label>
              <input
                id="assoc-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="পুরো নাম লিখুন"
                className={inputCls}
              />
            </div>
            <div className="mb-4">
              <label className={labelCls} htmlFor="assoc-position">
                পদবি *
              </label>
              <input
                id="assoc-position"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                placeholder="যেমন: অ্যাসোসিয়েট"
                className={inputCls}
              />
            </div>
            <div className="mb-6">
              <label className={labelCls} htmlFor="assoc-court">
                কোর্ট *
              </label>
              <input
                id="assoc-court"
                value={form.court}
                onChange={(e) => setForm({ ...form, court: e.target.value })}
                placeholder="যেমন: জজ কোর্ট, রাজশাহী"
                className={inputCls}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setForm(null)} disabled={saving} className={btnGhostCls}>
                বাতিল
              </button>
              <button type="button" onClick={() => void submit()} disabled={saving} className={btnGoldCls}>
                {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                {form.id ? "আপডেট করুন" : "যোগ করুন"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={!!toDelete}
        title="অ্যাসোসিয়েট মুছে ফেলবেন?"
        body={`"${toDelete?.name ?? ""}" — ওয়েবসাইট থেকে তাঁর তথ্য ও ছবি সরিয়ে দেওয়া হবে।`}
        busy={busyId === toDelete?._id}
        onConfirm={() => void doDelete()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
