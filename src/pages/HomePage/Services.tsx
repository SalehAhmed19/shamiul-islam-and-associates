import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { servicesData } from "@/data/Services";
import Message from "./Message";
import Reveal from "@/components/redesign/Reveal";
import SectionHeading from "@/components/redesign/SectionHeading";
import TiltCard from "@/components/redesign/TiltCard";

/**
 * Practice areas on Home — Message (founder) + 6 TiltCards from the
 * existing servicesData (i18n title/description keys preserved).
 * services_heading / services_subtitle were referenced with English
 * fallbacks in the original; they are NEW locale keys (see report).
 */
export default function Services() {
  const { t, i18n } = useTranslation();

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#faf8f3] pb-20 md:pb-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <Message />

      <div className="px-5 mx-auto mt-24 max-w-7xl sm:px-8 md:mt-32">
        <SectionHeading
          align="center"
          eyebrow={t("practice_area_heading")}
          title={t("services_heading", { defaultValue: "Our Practice Areas" })}
          subtitle={t("services_subtitle", {
            defaultValue:
              "Comprehensive legal solutions tailored to protect your rights and achieve your goals.",
          })}
        />

        <div className="grid grid-cols-1 gap-6 mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {servicesData.map((service, idx) => (
            <Reveal key={service.title}>
              <TiltCard className="h-full">
                <article className="relative flex flex-col h-full p-8 overflow-hidden transition-shadow duration-300 bg-white border shadow-sm group rounded-3xl border-slate-200/80 hover:shadow-xl">
                  <span
                    className="pointer-events-none absolute -right-2 -top-4 select-none text-7xl font-extrabold text-[#0b1220]/[0.05]"
                    aria-hidden="true"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#dbb671]/20 ring-1 ring-[#dbb671]/40 p-3.5">
                    <img
                      src={service.icon}
                      alt=""
                      className="object-contain w-full h-full"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold tracking-tight text-[#0b1220]">
                    {t(service.title)}
                  </h3>
                  <p className="flex-1 mt-3 leading-relaxed text-slate-600">
                    {t(service.description)}
                  </p>
                  <Link
                    to="/services"
                    className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#b8914f] transition hover:text-[#0b1220]"
                  >
                    {t("legal_exc_btn")}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-[#dbb671] transition-transform duration-500 group-hover:scale-x-100" />
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
