import { useTranslation } from "react-i18next";
import { Link as ScrollLink } from "react-scroll";
import { ArrowRight, MessageCircleQuestion } from "lucide-react";
import { images } from "@/assets/assets";
import Reveal from "@/components/redesign/Reveal";

/**
 * "Ask our experts" CTA band — preserves ask_title / ask_btn /
 * home_ask_expert_label and the react-scroll jump to "contact".
 */
export default function Ask() {
  const { t, i18n } = useTranslation();

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#faf8f3] py-16 md:py-20 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0b1220] text-white shadow-2xl">
            <img
              src={images.ask}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-25"
              loading="lazy"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0b1220] via-[#0b1220]/85 to-[#0b1220]/40"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-start gap-8 p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between lg:p-16">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-[#dbb671]">
                  <MessageCircleQuestion className="h-4 w-4" />
                  {t("home_ask_expert_label")}
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  {t("ask_title")}
                </h2>
              </div>
              <ScrollLink
                to="contact"
                smooth
                duration={500}
                offset={-80}
                className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#dbb671] px-8 py-4 text-sm font-bold uppercase tracking-widest text-[#0b1220] transition hover:bg-[#e8c98d]"
              >
                {t("ask_btn")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </ScrollLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
