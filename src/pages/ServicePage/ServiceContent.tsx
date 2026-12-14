import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/redesign/Reveal";
import ScalesAnimation from "@/components/redesign/ScalesAnimation";

/**
 * Services intro — service_content_* keys preserved
 * (heading contains <br /> markup, as before).
 */
export default function ServiceContent() {
  const { t, i18n } = useTranslation();

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#faf8f3] py-20 md:py-24 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <Reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#b8914f]">
              {t("practice_area_heading")}
            </p>
            <h2
              className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0b1220] sm:text-4xl lg:text-5xl"
              dangerouslySetInnerHTML={{ __html: t("service_content_heading") }}
            />
            <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />
            <p className="mt-6 leading-[1.9] text-slate-600">
              {t("service_content_p1")}
            </p>
            <p className="mt-4 leading-[1.9] text-slate-600">
              {t("service_content_p2")}
            </p>
            <Link
              to="/contact"
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-[#0b1220] px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-[#16233d]"
            >
              {t("banner_btn_text")}
              <ArrowRight className="h-4 w-4 text-[#dbb671] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        <Reveal>
          <div className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-[2rem] border border-[#dbb671]/40 bg-[#0b1220] p-10 shadow-2xl">
            <ScalesAnimation />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
