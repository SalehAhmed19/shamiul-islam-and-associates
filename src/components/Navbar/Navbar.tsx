import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { icons, images } from "../../assets/assets";
import { motion, AnimatePresence } from "framer-motion";
import { navbarVariants } from "@/motions/motions";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import { useTranslation } from "react-i18next";

/**
 * Navbar — redesign restyle (navy #0b1220 / gold #dbb671, demo topbar).
 *
 * Behaviour preserved 1:1 from the original component:
 * - routes: / /about /services /blogs /news /tools /contact (navLinks;
 *   "tools" label inline bn/en, no new locale keys)
 * - same i18n keys (nav_logo, nav_*, nav_phone_number), same LanguageSwitcher
 *   on desktop + mobile, same tel: phone pill
 * - scroll state (>20px), mobile menu open/close, close on route change,
 *   auto-close at >=1024px, body scroll lock while mobile menu is open,
 *   active-link underline (layoutId "desktop-underline"), navbarVariants.
 * (The original had no auth buttons; Clerk lives in main.tsx only.)
 *
 * New: a slim topbar (phone · email · office hours) above the nav bar,
 * hidden on small screens and collapsed once the page is scrolled or the
 * mobile menu opens, so the fixed header height returns to the original.
 * Topbar strings are inline bn/en (no new locale keys required).
 *
 * Bangla typography: letter-spacing (tracking-*) + uppercase break Bangla
 * conjuncts/matras (ভাঙ্গা ভাঙ্গা look) and leading-tight clips vowel signs,
 * so every text element below is language-aware — bn gets tracking-normal,
 * normal-case, leading-[1.7] and slightly larger text; en keeps the
 * tracked-uppercase design. redesign.css also has a :lang(bn) safety net.
 */
export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isBn = i18n.language === "bn";

  // Keep <html lang> in sync (MainLayout does this too — harmless duplicate,
  // guarantees the :lang(bn) font/letter-spacing rules in index.css +
  // redesign.css apply even if the layout changes).
  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  // Scroll logic
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Auto-close mobile menu if window is resized to desktop width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  // "tools" label is inline bn/en (no new locale keys, like the topbar).
  const navLinks = [
    "home",
    "about",
    "services",
    "blogs",
    "news",
    "tools",
    "contact",
  ];
  const navLabel = (item: string) =>
    item === "tools" ? (isBn ? "আইনি টুলস" : "Legal Tools") : t(`nav_${item}`);
  const showTopbar = !isScrolled && !isMobileMenuOpen;

  return (
    <motion.header
      variants={navbarVariants}
      initial="initial"
      animate="animate"
      lang={isBn ? "bn" : "en"}
      className={`fixed top-0 left-0 w-full z-50 ${
        isBn ? "font-bengali" : "font-english"
      }`}
    >
      {/* =========================================
          0. TOPBAR (demo) — collapses on scroll
          ========================================= */}
      <div
        className={`rd-topbar hidden md:block overflow-hidden transition-all duration-500 ease-in-out ${
          showTopbar ? "max-h-12 opacity-100" : "max-h-0 opacity-0"
        }`}
        aria-hidden={!showTopbar}
        inert={!showTopbar}
      >
        <div className="container flex items-center justify-between gap-4 px-4 py-[7px] mx-auto sm:px-6 lg:px-8 max-w-[1400px]">
          <span className="flex flex-wrap items-center gap-x-2">
            <span>
              {isBn ? "ফোন: " : "Phone: "}
              <a href="tel:+8801711602369">
                <b>{t("nav_phone_number")}</b>
              </a>
            </span>
            <span aria-hidden="true" className="text-[#dbb671]/60">
              ·
            </span>
            <span>
              {isBn ? "ইমেইল: " : "Email: "}
              <a href="mailto:adv.prince.islam@gmail.com">
                <b>adv.prince.islam@gmail.com</b>
              </a>
            </span>
          </span>
          <span className="hidden lg:block whitespace-nowrap">
            {isBn
              ? "রবিবার – বৃহস্পতিবার: সকাল ৯:০০ – সন্ধ্যা ৬:০০"
              : "Sunday – Thursday: 9:00 AM – 6:00 PM"}
          </span>
        </div>
      </div>

      {/* =========================================
          NAV BAR
          ========================================= */}
      <nav
        className={`transition-all duration-500 ease-in-out ${
          isScrolled || isMobileMenuOpen
            ? "bg-[#0b1220] backdrop-blur-xl py-2.5 sm:py-3 shadow-[0_16px_44px_rgba(0,0,0,0.45)] border-b border-[#dbb671]/35"
            : "bg-[#0b1220] backdrop-blur-md py-4 lg:py-5 border-b border-[#dbb671]/20"
        }`}
      >
        <div className="container flex items-center justify-between px-4 mx-auto sm:px-6 lg:px-8 max-w-[1400px]">
          {/* 1. LOGO SECTION */}
          <Link
            to="/"
            className="z-50 flex items-center gap-2.5 sm:gap-3 group shrink-0"
          >
            <div className="p-[2px] sm:p-[3px] transition-all duration-500 border-2 rounded-full border-[#dbb671]/40 group-hover:border-[#dbb671] group-hover:shadow-[0_0_15px_rgba(219,182,113,0.3)] shrink-0">
              <div className="flex items-center justify-center p-1 sm:p-1.5 bg-linear-to-b from-[#111827]/95 to-black/95 rounded-full shadow-inner">
                <img
                  src={images.logoLight}
                  alt="logo"
                  className="object-contain transition-transform duration-500 w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 xl:w-11 xl:h-11 group-hover:scale-110"
                />
              </div>
            </div>
            <span className="flex flex-col">
              <span
                className={`font-extrabold text-white whitespace-nowrap drop-shadow-md ${
                  isBn
                    ? "text-[13px] sm:text-[15px] lg:text-sm xl:text-[17px] tracking-normal normal-case leading-[1.7]"
                    : "text-xs sm:text-sm lg:text-[13px] xl:text-base tracking-widest uppercase leading-tight"
                }`}
              >
                {t("nav_logo")}
              </span>
              <span
                className={`hidden sm:block font-semibold text-[#dbb671] whitespace-nowrap ${
                  isBn
                    ? "text-[10px] xl:text-[11px] tracking-normal normal-case leading-[1.7]"
                    : "text-[9px] xl:text-[10px] tracking-[0.22em] uppercase"
                }`}
              >
                {isBn
                  ? "আইনজীবী · বাংলাদেশ সুপ্রিম কোর্ট"
                  : "Advocate · Supreme Court of Bangladesh"}
              </span>
            </span>
          </Link>

          {/* 2. DESKTOP MENU (Hidden on < 1024px) */}
          <div className="justify-center hidden lg:flex lg:px-2 xl:px-4">
            <ul className="flex items-center lg:gap-4 xl:gap-6">
              {navLinks.map((item) => {
                const isActive =
                  pathname === (item === "home" ? "/" : `/${item}`);
                return (
                  <motion.li
                    key={item}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative group/link"
                  >
                    <Link
                      to={item === "home" ? "/" : `/${item}`}
                      className={`font-bold transition-colors duration-300 hover:text-[#dbb671] ${
                        isBn
                          ? "lg:text-[13px] xl:text-[15px] tracking-normal normal-case leading-[1.7]"
                          : "lg:text-xs xl:text-sm uppercase tracking-[0.15em]"
                      } ${isActive ? "text-[#dbb671]" : "text-gray-200"}`}
                    >
                      {navLabel(item)}
                    </Link>
                    {/* Active Link Underline */}
                    {isActive ? (
                      <motion.div
                        layoutId="desktop-underline"
                        className="absolute -bottom-2 left-0 w-full h-[2px] bg-linear-to-r from-[#dbb671] to-[#c49a4a] rounded-full"
                        transition={{
                          type: "spring",
                          bounce: 0.2,
                          duration: 0.6,
                        }}
                      />
                    ) : (
                      <div className="absolute -bottom-2 left-0 w-0 h-[2px] bg-[#dbb671]/50 rounded-full transition-all duration-300 group-hover/link:w-full" />
                    )}
                  </motion.li>
                );
              })}
            </ul>
          </div>

          {/* 3. RIGHT ACTIONS (DESKTOP ONLY) */}
          <div className="items-center hidden gap-3 shrink-0 lg:flex xl:gap-5">
            <a
              href="tel:+8801711602369"
              className="flex items-center lg:gap-1.5 xl:gap-2 lg:px-3 xl:px-4 py-2 transition-all duration-300 border rounded-full group bg-white/5 backdrop-blur-md border-[#dbb671]/30 hover:bg-[#dbb671]/10 hover:border-[#dbb671]/60"
            >
              <div className="flex items-center justify-center w-5 h-5 rounded-full bg-[#dbb671]/20 shrink-0">
                <img
                  src={icons.call}
                  alt="call"
                  className="w-3 h-3 transition-transform group-hover:scale-110"
                />
              </div>
              <span
                className={`font-bold text-white whitespace-nowrap ${
                  isBn
                    ? "lg:text-[11px] xl:text-[13px] tracking-normal normal-case leading-[1.7]"
                    : "lg:text-[10px] xl:text-xs tracking-widest uppercase"
                }`}
              >
                {t("nav_phone_number")}
              </span>
            </a>
            <LanguageSwitcher />
          </div>

          {/* 4. MOBILE TOGGLE HAMBURGER BUTTON */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="z-50 p-2.5 -mr-2 text-white transition-colors border rounded-[10px] border-[#dbb671]/50 lg:hidden hover:bg-white/10 focus:outline-none shrink-0"
            aria-label="Toggle Menu"
            aria-expanded={isMobileMenuOpen}
          >
            <div className="relative w-6 h-5">
              <span
                className={`absolute block w-6 h-[2px] rounded-full bg-[#dbb671] transition-all duration-300 ${isMobileMenuOpen ? "rotate-45 top-2" : "top-0"}`}
              />
              <span
                className={`absolute block w-6 h-[2px] rounded-full bg-white top-2 transition-opacity duration-300 ${isMobileMenuOpen ? "opacity-0" : "opacity-100"}`}
              />
              <span
                className={`absolute block w-6 h-[2px] rounded-full bg-[#dbb671] transition-all duration-300 ${isMobileMenuOpen ? "-rotate-45 top-2" : "top-4"}`}
              />
            </div>
          </button>
        </div>
      </nav>

      {/* =========================================
          5. MOBILE MENU (FULLSCREEN GLASSMORPHISM)
          ========================================= */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "100dvh" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
            className="absolute left-0 flex flex-col w-full overflow-hidden border-t border-[#dbb671]/25 bg-[#0b1220]/98 backdrop-blur-3xl lg:hidden top-full"
          >
            <div className="flex-1 px-6 py-8 pb-32 overflow-y-auto sm:py-12">
              <ul className="flex flex-col items-center gap-7 sm:gap-10">
                {navLinks.map((item, index) => {
                  const isActive =
                    pathname === (item === "home" ? "/" : `/${item}`);
                  return (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 + 0.1 }}
                      className="w-full text-center"
                    >
                      <Link
                        to={item === "home" ? "/" : `/${item}`}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block font-bold transition-colors py-2 ${
                          isBn
                            ? "text-lg sm:text-xl md:text-2xl tracking-normal normal-case leading-[1.7]"
                            : "text-base sm:text-lg md:text-xl uppercase tracking-[0.2em]"
                        } ${
                          isActive
                            ? "text-[#dbb671]"
                            : "text-gray-300 hover:text-white"
                        }`}
                      >
                        {navLabel(item)}
                        {isActive && (
                          <span className="block w-8 h-1 mx-auto mt-2 rounded-full bg-[#dbb671]"></span>
                        )}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col items-center w-full max-w-xs gap-5 pt-8 mx-auto mt-8 border-t sm:gap-6 sm:pt-10 sm:mt-10 border-[#dbb671]/20"
              >
                <a
                  href="tel:+8801711602369"
                  className="flex items-center justify-center w-full gap-3 py-3.5 sm:py-4 text-white transition-colors border rounded-xl bg-white/5 hover:bg-[#dbb671]/20 border-[#dbb671]/30 hover:border-[#dbb671]/60"
                >
                  <img src={icons.call} alt="call" className="w-5 h-5" />
                  <span
                    className={`font-bold ${
                      isBn
                        ? "text-base sm:text-lg tracking-normal normal-case leading-[1.7]"
                        : "text-sm tracking-widest uppercase sm:text-base"
                    }`}
                  >
                    {t("nav_phone_number")}
                  </span>
                </a>

                {/* Language Switcher for Mobile */}
                <div className="flex items-center justify-center w-full py-2">
                  <LanguageSwitcher />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
