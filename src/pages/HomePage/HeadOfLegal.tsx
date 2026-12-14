import { useTranslation } from "react-i18next";
import { GraduationCap, Quote, ShieldCheck } from "lucide-react";
import { images } from "@/assets/assets";
import Reveal from "@/components/redesign/Reveal";
import ScalesAnimation from "@/components/redesign/ScalesAnimation";

/**
 * Head of Legal profile — navy stage, big 3:4 portrait, quote + bio.
 * All hol_* i18n keys preserved.
 */
export default function HeadOfLegal() {
  const { t, i18n } = useTranslation();

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#0b1220] py-20 text-white md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(219,182,113,0.14),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-3 rounded-[2rem] border border-[#dbb671]/30" aria-hidden="true" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-[#111a2e] shadow-2xl">
              <img
                src={images.prince2}
                alt={t("hol_name")}
                className="h-full w-full object-cover object-top"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/70 to-transparent p-6 pt-20">
                <p className="text-xl font-extrabold">{t("hol_name")}</p>
                <p className="mt-1 text-sm font-semibold text-[#dbb671]">
                  {t("hol_designation")} · {t("hol_court")}
                </p>
              </div>
            </div>
            <div className="absolute -right-4 -top-4 hidden h-24 w-24 md:block" aria-hidden="true">
              <ScalesAnimation />
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#dbb671]">
              {t("hol_meet_title")}
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {t("hol_quote_main")}{" "}
              <span className="text-[#dbb671]">{t("hol_quote_sub")}</span>
            </h2>
            <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />

            <p className="mt-7 leading-[1.9] text-slate-300">{t("hol_intro")}</p>

            <p className="mt-5 flex gap-3 leading-[1.9] text-slate-300">
              <GraduationCap className="mt-1 h-5 w-5 shrink-0 text-[#dbb671]" />
              <span>{t("hol_education")}</span>
            </p>

            <blockquote className="mt-8 rounded-2xl border border-[#dbb671]/30 bg-white/[0.04] p-6">
              <Quote className="h-6 w-6 text-[#dbb671]" />
              <p className="mt-3 text-lg font-semibold leading-relaxed text-slate-100">
                {t("hol_strategic_quote")}
              </p>
            </blockquote>

            <p className="mt-7 flex gap-3 font-semibold leading-relaxed text-slate-200">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#dbb671]" />
              <span>{t("hol_commitment")}</span>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
