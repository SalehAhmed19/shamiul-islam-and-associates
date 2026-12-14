import { useTranslation } from "react-i18next";
import { StepsData } from "@/data/StepsData";
import Reveal from "@/components/redesign/Reveal";
import SectionHeading from "@/components/redesign/SectionHeading";

/**
 * How we work — 4 steps from the existing StepsData (step_* keys),
 * restyled as a numbered navy timeline.
 */
export default function Steps() {
  const { t, i18n } = useTranslation();

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#0b1220] py-20 text-white md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(219,182,113,0.14),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          align="center"
          dark
          eyebrow={t("page_title_services")}
          title={t("rd_steps_heading", { defaultValue: "How We Work" })}
          subtitle={t("rd_steps_subtitle", {
            defaultValue:
              "A clear, guided path from your first consultation to a successful outcome.",
          })}
        />

        <ol className="relative mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <span
            className="absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-[#dbb671]/50 to-transparent lg:block"
            aria-hidden="true"
          />
          {StepsData.map((step, index) => (
            <li key={step.title} className="relative">
              <Reveal>
                <div className="group h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition-colors duration-300 hover:border-[#dbb671]/50">
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#dbb671]/10 p-4 ring-1 ring-[#dbb671]/40">
                    <img
                      src={step.icon}
                      alt=""
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                    <span className="absolute -right-2.5 -top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#dbb671] text-xs font-extrabold text-[#0b1220] shadow-lg">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold tracking-tight">
                    {t(step.title)}
                  </h3>
                  <p className="mt-2.5 leading-relaxed text-slate-300">
                    {t(step.description)}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
