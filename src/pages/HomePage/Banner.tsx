import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link as ScrollLink } from "react-scroll";
import { Link } from "react-router-dom";
import { ArrowRight, Phone, Scale, ShieldCheck } from "lucide-react";
import { images } from "@/assets/assets";
import DottedWorldMap from "@/components/redesign/DottedWorldMap";
import Counter from "@/components/redesign/Counter";

/**
 * Hero — navy #0b1220 stage, DottedWorldMap backdrop, gold #dbb671 accents.
 * Preserves banner_title / banner_description / banner_btn_text and the
 * react-scroll anchor to the "contact" element (FreeConsulForm).
 */
export default function Banner() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language === "bn";

  return (
    <section
      className={`rd-hero relative overflow-hidden bg-[#0b1220] text-white ${
        bn ? "font-bengali" : "font-english"
      }`}
    >
      {/* Dotted world map backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden="true">
        <DottedWorldMap />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(219,182,113,0.16),transparent_55%),linear-gradient(to_bottom,rgba(11,18,32,0.35),#0b1220_92%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-32 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-28 lg:pt-40">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex items-center gap-4"
          >
            <img src={images.logoLight} alt={t("nav_logo")} className="h-14 w-14 object-contain md:h-16 md:w-16" />
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dbb671]/40 bg-[#dbb671]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#dbb671]">
              <Scale className="h-3.5 w-3.5" />
              {t("hol_court")}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
            className="mt-8 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
          >
            {t("banner_title")}
          </motion.h1>

          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 72, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="mt-7 h-[3px] rounded-full bg-[#dbb671]"
          />

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: "easeOut" }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            {t("banner_description")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <ScrollLink
              to="contact"
              smooth
              duration={500}
              offset={-80}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#dbb671] px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-[#0b1220] transition hover:bg-[#e8c98d]"
            >
              {t("banner_btn_text")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </ScrollLink>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-white transition hover:border-[#dbb671] hover:text-[#dbb671]"
            >
              {t("nav_services")}
            </Link>
            <a
              href="tel:+8801711602369"
              className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-slate-200 transition hover:text-[#dbb671]"
            >
              <Phone className="h-4 w-4 text-[#dbb671]" />
              {t("nav_phone_number")}
            </a>
          </motion.div>

          {/* Trust strip — same figures as About/Stats */}
          <motion.dl
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease: "easeOut" }}
            className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8"
          >
            {[
              { value: 15, suffix: "+", label: t("stats_experience") },
              { value: 1200, suffix: "+", label: t("stats_case_closed") },
              { value: 98, suffix: "%", label: t("stats_success_rate") },
            ].map((s) => (
              <div key={s.label}>
                <dd className="text-3xl font-extrabold text-white sm:text-4xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  {s.label}
                </dt>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Hero portrait card */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <div className="absolute -inset-3 rounded-[2rem] border border-[#dbb671]/30" aria-hidden="true" />
          <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] bg-[#111a2e] shadow-2xl">
            <img
              src={images.prince2}
              alt={t("hol_name")}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/70 to-transparent p-6 pt-20">
              <p className="flex items-center gap-2 text-lg font-extrabold">
                <ShieldCheck className="h-5 w-5 text-[#dbb671]" />
                {t("hol_name")}
              </p>
              <p className="mt-1 text-sm text-[#dbb671]">
                {t("hol_designation")} · {t("hol_court")}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
