import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Award, Handshake, ShieldCheck } from "lucide-react";
import { images } from "@/assets/assets";
import Reveal from "@/components/redesign/Reveal";
import Counter from "@/components/redesign/Counter";

/**
 * Legal Excellence — image + copy + stat counters.
 * legal_exc_* keys preserved (heading contains <br /> markup, as before).
 */
export default function LegalExcellence() {
  const { t, i18n } = useTranslation();

  const points = [
    { icon: ShieldCheck, label: t("stats_success_rate"), value: 98, suffix: "%" },
    { icon: Handshake, label: t("stats_satisfied_clients"), value: 1200, suffix: "+" },
    { icon: Award, label: t("stats_experience"), value: 15, suffix: "+" },
  ];

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#0b1220] py-20 text-white md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(219,182,113,0.14),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] border border-[#dbb671]/30" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
              <img
                src={images.legal1}
                alt={t("nav_logo")}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/70 to-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#dbb671]">
              {t("nav_logo")}
            </p>
            <h2
              className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
              dangerouslySetInnerHTML={{ __html: t("legal_exc_heading") }}
            />
            <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />
            <p className="mt-6 leading-[1.9] text-slate-300">
              {t("legal_exc_description")}
            </p>

            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {points.map(({ icon: Icon, label, value, suffix }) => (
                <div key={label}>
                  <Icon className="h-5 w-5 text-[#dbb671]" />
                  <dd className="mt-2 text-2xl font-extrabold sm:text-3xl">
                    <Counter value={value} suffix={suffix} />
                  </dd>
                  <dt className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>

            <Link
              to="/about"
              className="group mt-10 inline-flex items-center gap-2 rounded-full bg-[#dbb671] px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-[#0b1220] transition hover:bg-[#e8c98d]"
            >
              {t("legal_exc_btn")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
