import { useTranslation } from "react-i18next";
import { videos } from "@/assets/assets";
import Reveal from "@/components/redesign/Reveal";
import Counter from "@/components/redesign/Counter";

/**
 * Stats — chamber video + animated Counter figures.
 * Numbers and stats_* keys preserved from the original
 * (1200+ satisfied clients, 98% success rate, 15+ years, 1200+ cases).
 */
export default function Stats() {
  const { t, i18n } = useTranslation();

  const stats = [
    { value: 1200, suffix: "+", label: t("stats_satisfied_clients") },
    { value: 98, suffix: "%", label: t("stats_success_rate") },
    { value: 15, suffix: "+", label: t("stats_experience") },
    { value: 1200, suffix: "+", label: t("stats_case_closed") },
  ];

  return (
    <section
      className={`rd-section relative overflow-hidden bg-[#0b1220] py-20 text-white md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(219,182,113,0.14),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative grid items-center px-5 mx-auto max-w-7xl gap-14 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#dbb671]">
              {t("nav_logo")}
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {t("stats_heading")}
            </h2>
            <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />
            <p className="mt-6 max-w-xl leading-[1.9] text-slate-300">
              {t("stats_description")}
            </p>

            <dl className="grid grid-cols-2 mt-12 gap-x-8 gap-y-10">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="border-l-2 border-[#dbb671]/50 pl-5"
                >
                  <dd className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </dd>
                  <dt className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <Reveal>
          <div className="relative">
            <div
              className="absolute -inset-3 rounded-[2rem] border border-[#dbb671]/30"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-[2rem] bg-[#111a2e] shadow-2xl">
              <video
                src={videos.legalVideo}
                className="aspect-[4/3] w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1220]/60 to-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
