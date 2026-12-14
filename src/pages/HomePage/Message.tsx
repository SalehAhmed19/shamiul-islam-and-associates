import { useTranslation } from "react-i18next";
import { images } from "@/assets/assets";
import Reveal from "@/components/redesign/Reveal";

/**
 * Founder message — rendered at the top of Services (as in the original).
 * Preserves message_heading / message_description, portrait + signature.
 */
export default function MessageSection() {
  const { t, i18n } = useTranslation();

  return (
    <div
      className={`mx-auto grid max-w-7xl items-center gap-12 px-5 pt-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:pt-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <Reveal>
        <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
          <div
            className="absolute -left-4 -top-4 h-full w-full rounded-[2rem] border border-[#dbb671]/50"
            aria-hidden="true"
          />
          <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] shadow-xl">
            <img
              src={images.prince}
              alt={t("hol_name")}
              className="h-full w-full object-cover object-top"
              loading="lazy"
            />
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#b8914f]">
            {t("hol_meet_title")}
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0b1220] sm:text-4xl lg:text-5xl">
            {t("message_heading")}
          </h2>
          <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />
          <p className="mt-6 max-w-2xl text-base leading-[1.9] text-slate-600 sm:text-lg">
            {t("message_description")}
          </p>
          <div className="mt-8 flex flex-wrap items-end gap-6">
            <img
              src={images.signature}
              alt={t("hol_name")}
              className="h-14 w-auto object-contain"
              loading="lazy"
            />
            <div>
              <p className="font-extrabold text-[#0b1220]">{t("hol_name")}</p>
              <p className="text-sm font-semibold text-[#b8914f]">
                {t("hol_designation")} · {t("hol_court")}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
