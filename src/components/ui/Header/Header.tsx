import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";

/**
 * Page hero header (shared) — same props as the original local Header
 * ({ title: i18n key, image }) and the shared ui/Header, restyled to the
 * navy/gold redesign: image backdrop, gold diamond rule, breadcrumb.
 */
export default function Header({
  title,
  image,
}: {
  title: string;
  image: string;
}) {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === "bn";

  return (
    <section
      className={`rd-page-header relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[#0b1220] text-white sm:min-h-[450px] lg:min-h-[520px] ${
        isBn ? "font-bengali" : "font-english"
      }`}
      lang={isBn ? "bn" : "en"}
    >
      <motion.div
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0b1220]/80 via-[#0b1220]/55 to-[#0b1220]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pb-16 pt-36 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="flex items-center gap-3"
          aria-hidden="true"
        >
          <span className="h-[2px] w-12 bg-gradient-to-r from-transparent to-[#dbb671] sm:w-16" />
          <span className="h-2.5 w-2.5 rotate-45 bg-[#dbb671] shadow-[0_0_12px_rgba(219,182,113,0.9)]" />
          <span className="h-[2px] w-12 bg-gradient-to-l from-transparent to-[#dbb671] sm:w-16" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
          className={`mt-7 text-4xl font-extrabold sm:text-5xl lg:text-6xl ${
            isBn
              ? "tracking-normal normal-case leading-[1.45]"
              : "uppercase leading-tight tracking-[0.12em]"
          }`}
        >
          {t(title)}
        </motion.h1>

        <motion.nav
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
          aria-label="Breadcrumb"
          className={`mt-8 flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-6 py-2 font-bold text-slate-300 backdrop-blur ${
            isBn
              ? "text-[13px] tracking-normal normal-case leading-[1.7]"
              : "text-xs uppercase tracking-[0.2em]"
          }`}
        >
          <Link to="/" className="transition hover:text-[#dbb671]">
            {t("nav_home")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#dbb671]" />
          <span className="text-white">{t(title)}</span>
        </motion.nav>
      </div>
    </section>
  );
}
