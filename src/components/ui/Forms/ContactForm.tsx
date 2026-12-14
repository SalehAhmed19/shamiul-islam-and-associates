import { useState } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  Loader2,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
} from "lucide-react";
import Button from "../Buttons/Button";
import { Input } from "../input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select";
import { axiosPublic } from "@/utils/axiosInstance";

/* Redesign (Part C) + REAL submit (original only console.log + toast).
   POST {VITE_baseURL}/contact  ->  backend POST /api/contact
   (VITE_baseURL already includes /api, same convention as "/blogs").
   Includes honeypot field `website`; loading / success / error states;
   WhatsApp fallback link always visible and highlighted on error. */

interface Inputs {
  name: string;
  phone: string;
  email: string;
  service: string;
  subject: string;
  message: string;
  website?: string; // honeypot — humans never see/fill this
}

const WHATSAPP_NUMBER = "8801711602369"; // +880 1711 602 369 (existing site number)

type Status = "idle" | "loading" | "success" | "error";

export default function ContactForm() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language?.startsWith("bn");
  const tr = (key: string, en: string, bnText: string) =>
    t(key, { defaultValue: bn ? bnText : en });

  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string>("");

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Inputs>();

  const whatsappLink = () => {
    const v = getValues();
    const text = [
      tr(
        "rd_wa_intro",
        "Hello, I would like a consultation.",
        "আসসালামু আলাইকুম, আমি পরামর্শ নিতে চাই।",
      ),
      v.name ? `${tr("rd_form_name", "Name", "নাম")}: ${v.name}` : "",
      v.subject
        ? `${tr("rd_form_subject", "Subject", "বিষয়")}: ${v.subject}`
        : "",
      v.message || "",
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    if (status === "loading") return;
    setStatus("loading");
    setServerError("");
    try {
      await axiosPublic.post("/contact", {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        service: data.service,
        subject: data.subject.trim(),
        message: data.message.trim(),
        website: data.website || "",
      });
      setStatus("success");
      toast.success(
        tr(
          "rd_form_success",
          "Message sent successfully. We will contact you soon.",
          "বার্তা সফলভাবে পাঠানো হয়েছে। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।",
        ),
      );
      reset();
    } catch (err: any) {
      setStatus("error");
      const msg =
        err?.response?.data?.message ||
        tr(
          "rd_form_error",
          "Could not send your message. Please try WhatsApp or call us directly.",
          "বার্তা পাঠানো যায়নি। অনুগ্রহ করে WhatsApp-এ মেসেজ করুন বা সরাসরি কল করুন।",
        );
      setServerError(msg);
      toast.error(msg);
    }
  };

  const labelCls = "text-sm font-bold uppercase tracking-wide text-gray-700";
  const inputCls =
    "w-full rounded-xl border border-[#ddd6c4] bg-[#fffdf8] px-5 py-3.5 text-base text-[#1c2433] shadow-sm transition placeholder:text-gray-400 focus:border-[#dbb671] focus:outline-none focus:ring-2 focus:ring-[#dbb671]/40";
  const errCls = "text-sm font-medium text-red-600";
  const required = tr(
    "rd_form_required",
    "This field is required",
    "এই ঘরটি পূরণ করা আবশ্যক",
  );

  return (
    <div className="rd-contact-form relative overflow-hidden rounded-[24px] border border-[#e7e0cf] bg-white p-6 shadow-[0_34px_70px_rgba(11,18,32,0.14)] sm:p-8 md:p-10">
      <div className="absolute left-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#dbb671] via-[#eecd8a] to-[#dbb671]" />

      <h3 className="text-2xl font-extrabold text-[#1c2433]">
        {tr(
          "rd_form_title",
          "Request a free consultation",
          "বিনামূল্যে পরামর্শের জন্য অনুরোধ করুন",
        )}
      </h3>
      <p className="mb-7 mt-2 text-[15px] leading-relaxed text-[#5b6472]">
        {tr(
          "rd_form_note",
          "Fill in the form and our legal team will get back to you. Your information stays confidential.",
          "ফর্মটি পূরণ করুন, আমাদের আইনি দল আপনার সাথে যোগাযোগ করবে। আপনার তথ্য সম্পূর্ণ গোপনীয় থাকবে।",
        )}
      </p>

      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-3 px-5 py-4 mb-6 border rounded-2xl border-emerald-200 bg-emerald-50 text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-medium">
            {tr(
              "rd_form_success",
              "Message sent successfully. We will contact you soon.",
              "বার্তা সফলভাবে পাঠানো হয়েছে। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।",
            )}
          </p>
        </div>
      )}
      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-3 px-5 py-4 mb-6 text-red-800 border border-red-200 rounded-2xl bg-red-50"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">{serverError}</p>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#1faa55] px-5 py-2 font-bold text-white transition hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
              {tr(
                "rd_form_whatsapp",
                "Send via WhatsApp instead",
                "পরিবর্তে WhatsApp-এ পাঠান",
              )}
            </a>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* Honeypot: hidden from humans, bots fill it -> backend drops silently */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
        >
          <label htmlFor="website">Website</label>
          <input
            id="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="flex flex-col w-full gap-2">
            <label htmlFor="name" className={labelCls}>
              {tr("rd_form_name", "Full name", "পুরো নাম")} *
            </label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder={tr("rd_form_name_ph", "Your name", "আপনার নাম")}
              className={inputCls}
              {...register("name", {
                required,
                minLength: { value: 2, message: required },
              })}
            />
            {errors.name && <p className={errCls}>{errors.name.message}</p>}
          </div>
          <div className="flex flex-col w-full gap-2">
            <label htmlFor="phone" className={labelCls}>
              {tr("rd_form_phone", "Phone number", "ফোন নম্বর")} *
            </label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+880 1700-000000"
              className={inputCls}
              {...register("phone", {
                required,
                pattern: {
                  value: /^[+\d][\d\s-]{6,19}$/,
                  message: tr(
                    "rd_form_phone_invalid",
                    "Enter a valid phone number",
                    "সঠিক ফোন নম্বর দিন",
                  ),
                },
              })}
            />
            {errors.phone && <p className={errCls}>{errors.phone.message}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="flex flex-col w-full gap-2">
            <label htmlFor="email" className={labelCls}>
              {tr("rd_form_email", "Email address", "ইমেইল ঠিকানা")} *
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={inputCls}
              {...register("email", {
                required,
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: tr(
                    "rd_form_email_invalid",
                    "Enter a valid email address",
                    "সঠিক ইমেইল ঠিকানা দিন",
                  ),
                },
              })}
            />
            {errors.email && <p className={errCls}>{errors.email.message}</p>}
          </div>
          <div className="flex flex-col w-full gap-2">
            <label htmlFor="service" className={labelCls}>
              {tr("rd_form_service", "Area of practice", "আইনি ক্ষেত্র")} *
            </label>
            <Controller
              control={control}
              name="service"
              rules={{ required }}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="service" className={`${inputCls} h-auto`}>
                    <SelectValue
                      placeholder={tr(
                        "rd_form_service_ph",
                        "Select service area",
                        "আইনি ক্ষেত্র নির্বাচন করুন",
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200 shadow-xl rounded-xl">
                    <SelectItem value="Civil Law">Civil Law</SelectItem>
                    <SelectItem value="Banking Law">Banking Law</SelectItem>
                    <SelectItem value="Corporate Law">Corporate Law</SelectItem>
                    <SelectItem value="Criminal Law">Criminal Law</SelectItem>
                    <SelectItem value="Cyber Law">Cyber Law</SelectItem>
                    <SelectItem value="Family Law">Family Law</SelectItem>
                    <SelectItem value="Other">
                      {tr("rd_form_service_other", "Other", "অন্যান্য")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.service && (
              <p className={errCls}>{errors.service.message}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="subject" className={labelCls}>
            {tr("rd_form_subject", "Subject", "বিষয়")} *
          </label>
          <Input
            id="subject"
            type="text"
            placeholder={tr(
              "rd_form_subject_ph",
              "Briefly describe your legal issue",
              "আপনার আইনি সমস্যাটি সংক্ষেপে লিখুন",
            )}
            className={inputCls}
            {...register("subject", { required })}
          />
          {errors.subject && <p className={errCls}>{errors.subject.message}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="message" className={labelCls}>
            {tr("rd_form_message", "Message", "বার্তা")} *
          </label>
          <textarea
            id="message"
            rows={5}
            placeholder={tr(
              "rd_form_message_ph",
              "Provide details about your case or consultation request…",
              "আপনার মামলা বা পরামর্শের বিষয়ে বিস্তারিত লিখুন...",
            )}
            className={`${inputCls} resize-none`}
            {...register("message", {
              required,
              minLength: {
                value: 10,
                message: tr(
                  "rd_form_message_short",
                  "Please write at least 10 characters",
                  "অন্তত ১০টি অক্ষর লিখুন",
                ),
              },
            })}
          />
          {errors.message && <p className={errCls}>{errors.message.message}</p>}
        </div>

        <Button
          type="submit"
          className="w-full rounded-full bg-gradient-to-br from-[#dbb671] to-[#c49a4a] px-7 py-3.5 text-lg font-bold tracking-wide text-[#141a26] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          {status === "loading" ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              {tr("rd_form_sending", "Sending…", "পাঠানো হচ্ছে...")}
            </span>
          ) : (
            tr(
              "rd_form_submit",
              "Request a free consultation",
              "বিনামূল্যে পরামর্শের জন্য অনুরোধ করুন",
            )
          )}
        </Button>

        <p className="text-center text-sm text-[#5b6472]">
          {tr("rd_form_or", "Prefer chat?", "চ্যাটে কথা বলতে চান?")}{" "}
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[#1faa55] hover:underline"
          >
            <MessageCircle className="w-4 h-4" />
            {tr(
              "rd_form_whatsapp_short",
              "Message us on WhatsApp",
              "WhatsApp-এ মেসেজ করুন",
            )}
          </a>
        </p>
      </form>
    </div>
  );
}
