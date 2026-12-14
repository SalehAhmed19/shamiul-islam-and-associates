import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Element } from "react-scroll";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { images } from "@/assets/assets";
import { axiosPublic } from "@/utils/axiosInstance";
import Reveal from "@/components/redesign/Reveal";

/**
 * Free consultation form — now WIRED (the original ContactForm only
 * console.log'd + toasted success).
 *
 * Submit: POST {VITE_baseURL}/api/contact via the existing axiosPublic
 * instance (baseURL = import.meta.env.VITE_baseURL — the repo's actual
 * API-base env name; there is no VITE_API_URL in this codebase).
 * Loading / success / error via react-hot-toast (existing toast lib).
 * On failure a WhatsApp fallback link (prefilled with the enquiry) is
 * shown, using VITE_PHONE_NUMBER (same env as the floating WhatsApp
 * button), falling back to the chamber number from the locale files.
 *
 * Field names preserved from the original ContactForm Inputs interface:
 * name, phone, email, service, subject, message.
 * react-scroll anchor name="contact" preserved (Banner/Ask scroll here).
 */

interface Inputs {
  name: string;
  phone: string;
  email: string;
  service: string;
  subject: string;
  message: string;
}

const SERVICE_OPTIONS = [
  "Civil Law",
  "Criminal Law",
  "Family Law",
  "Banking Law",
  "Corporate Law",
  "Cyber Law",
] as const;

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#dbb671] focus:ring-2 focus:ring-[#dbb671]/40 disabled:opacity-60";
const labelCls =
  "mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-600";

export default function FreeConsulForm() {
  const { t, i18n } = useTranslation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Inputs>();
  const [submitting, setSubmitting] = useState(false);
  const [failedData, setFailedData] = useState<Inputs | null>(null);

  const whatsappHref = (data: Inputs) => {
    const raw = String(import.meta.env.VITE_PHONE_NUMBER || "8801711602369");
    const phone = raw.replace(/\D/g, "");
    const text = [
      t("consult_title").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
      `${data.name} (${data.phone})`,
      data.service ? `Service: ${data.service}` : "",
      data.subject,
      data.message,
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    setSubmitting(true);
    setFailedData(null);
    const toastId = toast.loading(
      t("rd_form_sending", { defaultValue: "Sending your enquiry…" }),
    );
    try {
      await axiosPublic.post("/contact", data);
      toast.success(
        t("rd_form_success", {
          defaultValue:
            "Thank you! Your enquiry has been sent. We will contact you soon.",
        }),
        { id: toastId },
      );
      reset();
    } catch {
      toast.error(
        t("rd_form_error", {
          defaultValue:
            "Sorry, sending failed. Please try WhatsApp or call us directly.",
        }),
        { id: toastId },
      );
      setFailedData(data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Element name="contact">
      <section
        className={`rd-section relative overflow-hidden bg-[#faf8f3] py-20 md:py-28 ${
          i18n.language === "bn" ? "font-bengali" : "font-english"
        }`}
      >
        <div className="mx-auto grid max-w-7xl items-start gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <img
                src={images.logoV2}
                alt={t("nav_logo")}
                className="h-20 w-20 object-contain"
                loading="lazy"
              />
              <h2
                className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#0b1220] sm:text-4xl lg:text-5xl"
                dangerouslySetInnerHTML={{ __html: t("consult_title") }}
              />
              <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />
              <p className="mt-6 max-w-xl leading-[1.9] text-slate-600">
                {t("consult_description")}
              </p>
              <a
                href="tel:+8801711602369"
                className="mt-8 inline-block text-lg font-extrabold text-[#0b1220] transition hover:text-[#b8914f]"
              >
                {t("nav_phone_number")}
              </a>
            </div>
          </Reveal>

          <Reveal>
            <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-xl sm:p-10">
              <span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#dbb671] via-[#eecd8a] to-[#dbb671]" />
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="consult-name" className={labelCls}>
                      {t("rd_form_name", { defaultValue: "Full Name" })} *
                    </label>
                    <input
                      id="consult-name"
                      type="text"
                      autoComplete="name"
                      placeholder="John Doe"
                      disabled={submitting}
                      className={inputCls}
                      {...register("name", { required: true })}
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-sm font-medium text-red-600">
                        {t("rd_form_required", { defaultValue: "This field is required." })}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="consult-phone" className={labelCls}>
                      {t("rd_form_phone", { defaultValue: "Phone Number" })} *
                    </label>
                    <input
                      id="consult-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+880 1700-000000"
                      disabled={submitting}
                      className={inputCls}
                      {...register("phone", { required: true })}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-sm font-medium text-red-600">
                        {t("rd_form_required", { defaultValue: "This field is required." })}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="consult-email" className={labelCls}>
                      {t("rd_form_email", { defaultValue: "Email Address" })}
                    </label>
                    <input
                      id="consult-email"
                      type="email"
                      autoComplete="email"
                      placeholder="john@example.com"
                      disabled={submitting}
                      className={inputCls}
                      {...register("email")}
                    />
                  </div>
                  <div>
                    <label htmlFor="consult-service" className={labelCls}>
                      {t("rd_form_service", { defaultValue: "Service Area" })}
                    </label>
                    <select
                      id="consult-service"
                      disabled={submitting}
                      className={inputCls}
                      defaultValue=""
                      {...register("service")}
                    >
                      <option value="" disabled>
                        {t("rd_form_service_placeholder", {
                          defaultValue: "Select Service Area",
                        })}
                      </option>
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="consult-subject" className={labelCls}>
                    {t("rd_form_subject", { defaultValue: "Subject" })}
                  </label>
                  <input
                    id="consult-subject"
                    type="text"
                    placeholder={t("rd_form_subject_placeholder", {
                      defaultValue: "Briefly describe your legal issue",
                    })}
                    disabled={submitting}
                    className={inputCls}
                    {...register("subject")}
                  />
                </div>

                <div>
                  <label htmlFor="consult-message" className={labelCls}>
                    {t("rd_form_message", { defaultValue: "Your Message" })} *
                  </label>
                  <textarea
                    id="consult-message"
                    rows={5}
                    placeholder={t("rd_form_message_placeholder", {
                      defaultValue:
                        "Provide details about your case or consultation request...",
                    })}
                    disabled={submitting}
                    className={`${inputCls} resize-y`}
                    {...register("message", { required: true })}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-sm font-medium text-red-600">
                      {t("rd_form_required", { defaultValue: "This field is required." })}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0b1220] px-8 py-4 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-[#16233d] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#dbb671]" />
                  ) : (
                    <Send className="h-4 w-4 text-[#dbb671]" />
                  )}
                  {submitting
                    ? t("rd_form_sending", { defaultValue: "Sending your enquiry…" })
                    : t("banner_btn_text")}
                </button>

                {failedData && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                    <p className="font-semibold text-red-800">
                      {t("rd_form_error", {
                        defaultValue:
                          "Sorry, sending failed. Please try WhatsApp or call us directly.",
                      })}
                    </p>
                    <a
                      href={whatsappHref(failedData)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-[#0b1220] transition hover:brightness-105"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {t("rd_form_whatsapp", {
                        defaultValue: "Send via WhatsApp instead",
                      })}
                    </a>
                  </div>
                )}
              </form>
            </div>
          </Reveal>
        </div>
      </section>
    </Element>
  );
}
