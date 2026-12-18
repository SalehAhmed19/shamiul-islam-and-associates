import {
  FaFacebookF,
  FaInstagram,
  FaLinkedin,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { images } from "../../assets/assets";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { footerVariants } from "@/motions/motions";
import TotalVisitors from "../TotalVisitors";
import { useTranslation } from "react-i18next";

/**
 * Footer — redesign restyle (deep navy #070d18, gold #dbb671 accents,
 * gold gradient hairline on top, demo footer treatment).
 *
 * Content/logic preserved 1:1 from the original component:
 * - same i18n keys (nav_logo, footer_desc, footer_quick_links,
 *   footer_find_us, footer_address, footer_important_links,
 *   footer_important_link_1..6, footer_rights, footer_developed, nav_*)
 * - same routes (/ /about /services /blogs /contact), same 5 social URLs,
 *   same 6 important-link URLs, same phone/email, same copyright links
 *   (adv.prince.islam Facebook, TechXbureau), same TotalVisitors,
 *   same footerVariants whileInView animation and bg image.
 *
 * Note: the second phone line keeps the original href exactly as found
 * (displayed "+880 1717 260 765" linking to tel:+8801711602369) — flagged
 * for the parent to fix deliberately if desired.
 */
export default function Footer() {
  const { t, i18n } = useTranslation();
  const isBn = i18n.language === "bn";
  // Bangla: no letter-spacing/uppercase (breaks conjuncts/matras),
  // taller line-height so vowel signs are not clipped. See Navbar.
  const bnHead = isBn
    ? "tracking-normal normal-case leading-[1.7]"
    : "tracking-widest uppercase";

  return (
    <motion.footer
      variants={footerVariants}
      initial="initial"
      whileInView="whileInView"
      viewport={{ once: true }}
      style={{
        backgroundImage: `url(${images.footer})`,
      }}
      className={`relative text-white bg-center bg-no-repeat bg-cover ${
        isBn ? "font-bengali" : "font-english"
      }`}
      lang={isBn ? "bn" : "en"}
    >
      {/* --- Premium Dark Overlay (deep navy, demo footer) --- */}
      <div className="absolute inset-0 bg-linear-to-b from-[#0b1220]/97 via-[#070d18]/98 to-[#070d18]"></div>
      {/* Gold gradient hairline along the top edge */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#dbb671] to-transparent"
      ></div>

      <div className="container relative z-10 px-6 pt-16 pb-8 mx-auto md:pt-20 max-w-7xl">
        {/* --- Main Footer Grid --- */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand & About (4 cols) */}
          <div className="col-span-1 space-y-6 sm:col-span-2 lg:col-span-4 md:pr-6">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <img
                src={images.logoV2}
                alt="logo"
                className="object-contain w-12 h-12 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="flex flex-col">
                <span
                  className={`text-lg font-bold xl:text-xl drop-shadow-md ${
                    isBn
                      ? "tracking-normal normal-case leading-[1.7]"
                      : "tracking-tight uppercase leading-tight"
                  }`}
                >
                  {t("nav_logo")}
                </span>
                <span
                  className={`font-semibold text-[#dbb671] ${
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

            <p className="text-sm leading-relaxed text-[#aeb9cc] sm:text-base">
              {t("footer_desc")}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              {[
                {
                  icon: FaFacebookF,
                  link: "https://www.facebook.com/shamiul.associates/",
                  label: "Facebook",
                },
                {
                  icon: FaXTwitter,
                  link: "https://x.com/advprinceislam",
                  label: "X (Twitter)",
                },
                {
                  icon: FaInstagram,
                  link: "https://www.instagram.com/adv_shamiul/",
                  label: "Instagram",
                },
                {
                  icon: FaLinkedin,
                  link: "https://www.linkedin.com/in/advprinceislam/",
                  label: "LinkedIn",
                },
                {
                  icon: FaYoutube,
                  link: "https://www.youtube.com/AdvPrinceIslam",
                  label: "YouTube",
                },
              ].map((social) => (
                <a
                  key={social.link}
                  href={social.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex items-center justify-center w-10 h-10 transition-all duration-300 rounded-full bg-white/5 border border-[#dbb671]/25 text-white hover:bg-[#dbb671] hover:border-[#dbb671] hover:text-[#141a26] hover:-translate-y-1 hover:shadow-lg hover:shadow-[#dbb671]/20"
                >
                  <social.icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links (2 cols) */}
          <div className="col-span-1 lg:col-span-2">
            <div className="mb-6">
              <h5 className={`text-base font-bold text-white ${bnHead}`}>
                {t("footer_quick_links")}
              </h5>
              <div className="w-10 h-[3px] mt-3 bg-linear-to-r from-[#dbb671] to-transparent rounded-full"></div>
            </div>

            <ul className="space-y-3 text-sm text-[#aeb9cc] sm:text-base">
              {[
                { name: t("nav_home"), path: "/" },
                { name: t("nav_about"), path: "/about" },
                { name: t("nav_services"), path: "/services" },
                { name: t("nav_blogs"), path: "/blogs" },
                { name: isBn ? "আইনি টুলস" : "Legal Tools", path: "/tools" },
                { name: t("nav_contact"), path: "/contact" },
              ].map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="rd-footer-link">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Find Us (3 cols) */}
          <div className="col-span-1 lg:col-span-3">
            <div className="mb-6">
              <h5 className={`text-base font-bold text-white ${bnHead}`}>
                {t("footer_find_us")}
              </h5>
              <div className="w-10 h-[3px] mt-3 bg-linear-to-r from-[#dbb671] to-transparent rounded-full"></div>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-[#aeb9cc] sm:text-base">
              <p className="transition-colors hover:text-gray-200">
                {t("footer_address")}
              </p>
              <p className="font-semibold tracking-wider text-white">
                <a
                  href="tel:+8801711602369"
                  className="hover:text-[#dbb671] transition-colors"
                >
                  +880 1711 602 369
                </a>
              </p>
              <p className="font-semibold tracking-wider text-white">
                <a
                  href="tel:+8801711602369"
                  className="hover:text-[#dbb671] transition-colors"
                >
                  +880 1717 260 765
                </a>
              </p>
              <p>
                <a
                  href="mailto:adv.prince.islam@gmail.com"
                  className="hover:text-[#dbb671] transition-colors break-all"
                >
                  adv.prince.islam@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Column 4: Important Links (3 cols) */}
          <div className="col-span-1 lg:col-span-3">
            <div className="mb-6">
              <h5 className={`text-base font-bold text-white ${bnHead}`}>
                {t("footer_important_links")}
              </h5>
              <div className="w-10 h-[3px] mt-3 bg-linear-to-r from-[#dbb671] to-transparent rounded-full"></div>
            </div>

            <ul className="space-y-3 text-sm text-[#aeb9cc] sm:text-base">
              {[
                {
                  link: "https://judiciary.gov.bd/bn",
                  title: t("footer_important_link_1"),
                },
                {
                  link: "https://www.supremecourt.gov.bd/",
                  title: t("footer_important_link_2"),
                },
                {
                  link: "https://scba.org.bd/",
                  title: t("footer_important_link_3"),
                },
                {
                  link: "https://dhakabarassociation.com/",
                  title: t("footer_important_link_4"),
                },
                {
                  link: "https://uttoradhikar.gov.bd/",
                  title: t("footer_important_link_5"),
                },
                {
                  link: "http://bdlaws.minlaw.gov.bd/",
                  title: t("footer_important_link_6"),
                },
              ].map((item) => (
                <li key={item.link}>
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="rd-footer-link"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright & Bottom Section */}
        <div className="flex flex-col items-center justify-between gap-4 pt-8 mt-16 text-sm text-gray-500 border-t border-white/10 md:flex-row">
          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()}{" "}
            <a
              href="https://www.facebook.com/adv.prince.islam/"
              target="_blank"
              rel="noreferrer"
              className="font-bold text-gray-300 transition-colors hover:text-[#dbb671]"
            >
              Shamiul Islam & Associates
            </a>
            . {t("footer_rights")} | {t("footer_developed")}{" "}
            <a
              href="https://www.facebook.com/techxbureau"
              target="_blank"
              rel="noreferrer"
              className="font-bold tracking-wide text-gray-300 transition-colors hover:text-white"
            >
              Tech<span className="text-[#dbb671]">X</span>bureau
            </a>
          </p>

          {/* Total Visitors Component */}
          <div className="flex items-center">
            <TotalVisitors />
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
