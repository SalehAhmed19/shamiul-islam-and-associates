import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Check } from "lucide-react";
import { servicesData } from "@/data/Services";
import Reveal from "@/components/redesign/Reveal";
import SectionHeading from "@/components/redesign/SectionHeading";
import TiltCard from "@/components/redesign/TiltCard";

/**
 * Practice areas — all 6 areas in detail (alternating rows).
 * Title/description come from the existing servicesData i18n keys;
 * the longer detail paragraph + "includes" chips are NEW
 * rd_service_* keys (bn+en supplied in the Part B report).
 * Detail keys are keyed by the existing title key so they stay in
 * sync if servicesData is reordered.
 */

const DETAILS: Record<
  string,
  { detailKey: string; detailDefault: string; includes: string[] }
> = {
  service_civil_title: {
    detailKey: "rd_service_civil_detail",
    detailDefault:
      "From land and property disputes to injunctions, declarations and money suits, we prepare your documents, evidence and strategy for every stage — trial court to the High Court Division.",
    includes: [
      "Land & property disputes",
      "Injunctions",
      "Money suits",
      "Writ petitions",
    ],
  },
  service_criminal_title: {
    detailKey: "rd_service_criminal_detail",
    detailDefault:
      "Strong, prepared defence at every stage: bail, trial, appeal and revision. We protect your rights from the first GD/FIR through to final judgment.",
    includes: [
      "Bail & anticipatory bail",
      "Trial defence",
      "Appeals & revisions",
      "Quashment",
    ],
  },
  service_family_title: {
    detailKey: "rd_service_family_detail",
    detailDefault:
      "Compassionate, discreet handling of divorce, dower (denmohor), maintenance, custody and inheritance — with mediation first wherever it protects your family.",
    includes: [
      "Divorce & talaq notice",
      "Dower & maintenance",
      "Child custody",
      "Inheritance",
    ],
  },
  service_banking_title: {
    detailKey: "rd_service_banking_detail",
    detailDefault:
      "Loan recovery, Artha Rin Adalat matters, cheque dishonour (NI Act) cases and banking documentation — for both financial institutions and borrowers.",
    includes: [
      "Artha Rin Adalat",
      "Cheque dishonour",
      "Loan documentation",
      "Recovery suits",
    ],
  },
  service_corporate_title: {
    detailKey: "rd_service_corporate_detail",
    detailDefault:
      "Company formation, RJSC compliance, contracts, partnership deeds and commercial disputes — practical counsel that keeps your business moving.",
    includes: [
      "Company formation",
      "RJSC compliance",
      "Contracts & deeds",
      "Commercial disputes",
    ],
  },
  service_cyber_title: {
    detailKey: "rd_service_cyber_detail",
    detailDefault:
      "Online blackmail, hacking, digital fraud and false cyber cases: we help victims act fast and defend those wrongly accused, including clients abroad.",
    includes: [
      "Online blackmail",
      "Hacking & fraud",
      "Digital evidence",
      "False-case defence",
    ],
  },
};

export default function PracticeArea() {
  const { t, i18n } = useTranslation();

  return (
    <section
      className={`rd-section overflow-hidden bg-[#faf8f3] py-20 md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div className="px-5 mx-auto max-w-7xl sm:px-8">
        <SectionHeading
          align="center"
          eyebrow={t("practice_area_heading")}
          title={t("services_heading", { defaultValue: "Our Practice Areas" })}
          subtitle={t("practice_area_subtitle")}
        />

        <div className="mt-16 space-y-8">
          {servicesData.map((service, idx) => {
            const detail = DETAILS[service.title];
            const reversed = idx % 2 === 1;
            return (
              <Reveal key={service.title}>
                <TiltCard>
                  <article
                    className={`group relative grid overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl lg:grid-cols-[0.38fr_0.62fr] ${
                      reversed ? "lg:[direction:rtl]" : ""
                    }`}
                  >
                    {/* Icon panel */}
                    <div className="relative flex min-h-56 items-center justify-center overflow-hidden bg-[#0b1220] p-10 [direction:ltr]">
                      <span
                        className="pointer-events-none absolute -bottom-6 right-3 select-none text-8xl font-extrabold text-white/[0.06]"
                        aria-hidden="true"
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(219,182,113,0.18),transparent_65%)]"
                        aria-hidden="true"
                      />
                      <img
                        src={service.icon}
                        alt=""
                        loading="lazy"
                        className="relative object-contain transition-transform duration-500 h-28 w-28 brightness-0 invert opacity-90 group-hover:scale-110 sm:h-32 sm:w-32"
                      />
                    </div>

                    {/* Copy */}
                    <div className="p-7 [direction:ltr] sm:p-10">
                      <h3 className="text-2xl font-extrabold tracking-tight text-[#0b1220] sm:text-3xl">
                        {t(service.title)}
                      </h3>
                      <div className="mt-4 h-1 w-12 rounded-full bg-[#dbb671]" />
                      <p className="mt-5 leading-[1.85] text-slate-600">
                        {t(service.description)}
                      </p>
                      {detail && (
                        <p className="mt-3 leading-[1.85] text-slate-600">
                          {t(detail.detailKey, {
                            defaultValue: detail.detailDefault,
                          })}
                        </p>
                      )}
                      {detail && (
                        <ul className="mt-6 flex flex-wrap gap-2.5">
                          {detail.includes.map((item, i) => (
                            <li
                              key={item}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#dbb671]/60 bg-[#dbb671]/10 px-3.5 py-1.5 text-xs font-bold text-[#0b1220]"
                            >
                              <Check className="h-3.5 w-3.5 text-[#b8914f]" />
                              {t(`${detail.detailKey}_inc${i + 1}`, {
                                defaultValue: item,
                              })}
                            </li>
                          ))}
                        </ul>
                      )}
                      <Link
                        to="/contact"
                        className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#b8914f] transition hover:text-[#0b1220]"
                      >
                        {t("ask_btn")}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                    <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-[#dbb671] transition-transform duration-500 group-hover:scale-x-100" />
                  </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
