import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react";
import ContactForm from "../../components/ui/Forms/ContactForm";
import Ask from "../HomePage/Ask";
import Reveal from "../../components/redesign/Reveal";
import DottedWorldMap from "../../components/redesign/DottedWorldMap";
import SEO from "@/components/SEO";

/* Redesign (Part C): navy #0b1220 / gold #dbb671, rd- classes.
   Contact details, Google Map embed and Ask section preserved from the
   original page; form now really POSTs via ContactForm (see that file). */

const PHONES = ["+880 1711 602 369", "+880 1717 260 765"];
const EMAIL = "adv.prince.islam@gmail.com";
const MAP_SRC =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4713.672920403525!2d90.4104194!3d23.712493900000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b9006ff7419b%3A0xf565c2cb52f9d3ab!2sAdvocate%20Shamiul%20Islam%20Prince%20%26%20Associates!5e1!3m2!1sen!2sbd!4v1765907450771!5m2!1sen!2sbd";

export default function Contact() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language?.startsWith("bn");
  const tr = (key: string, en: string, bnText: string) =>
    t(key, { defaultValue: bn ? bnText : en });

  const infoCards = [
    {
      icon: Phone,
      title: t("contact_phone_title"),
      body: (
        <>
          {PHONES.map((p) => (
            <a
              key={p}
              href={`tel:${p.replace(/\s/g, "")}`}
              className="block font-bold text-[#c49a4a] transition hover:text-[#1c2433]"
            >
              {p}
            </a>
          ))}
          <span className="block mt-1">
            {tr(
              "rd_contact_wa_note",
              "You can also message us on WhatsApp",
              "WhatsApp-এও মেসেজ করতে পারবেন",
            )}
          </span>
        </>
      ),
    },
    {
      icon: Mail,
      title: t("contact_email_title"),
      body: (
        <a
          href={`mailto:${EMAIL}`}
          className="break-all font-bold text-[#c49a4a] transition hover:text-[#1c2433]"
        >
          {EMAIL}
        </a>
      ),
    },
    {
      icon: MapPin,
      title: t("contact_address_title"),
      body: <span>{t("footer_address")}</span>,
    },
    {
      icon: Clock,
      title: t("contact_hours_title"),
      body: (
        <>
          <span className="block">{t("contact_hours_week")}</span>
          <span className="block">{t("contact_hours_off")}</span>
        </>
      ),
    },
  ];

  return (
    <section
      className={`rd-page bg-white ${bn ? "font-bengali" : "font-english"}`}
    >
      <SEO
        title={`${t("contact_heading")} | Adv Prince`}
        description={t("contact_desc")}
        image=""
        url="https://www.advprince.com/contact"
      />

      {/* ---------- Banner ---------- */}
      <div className="rd-banner relative overflow-hidden bg-[#0b1220] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_380px_at_86%_0%,rgba(219,182,113,0.20),transparent_60%)]" />
        <div className="pointer-events-none absolute -right-10 top-0 hidden h-full w-[520px] opacity-40 lg:block">
          <DottedWorldMap className="w-full h-full" />
        </div>
        <div className="relative py-16 rd-wrap md:py-20">
          <nav className="mb-4 text-sm rd-crumb text-white/70">
            <Link to="/" className="transition hover:text-[#dbb671]">
              {t("nav_home")}
            </Link>
            <span className="mx-2">/</span>
            <b className="font-semibold text-[#dbb671]">
              {t("contact_heading")}
            </b>
          </nav>
          <h1 className="text-4xl font-extrabold leading-tight rd-banner-title md:text-5xl">
            {t("contact_heading")}
          </h1>
          <p className="max-w-2xl mt-4 text-base leading-relaxed text-white/75 md:text-lg">
            {t("contact_desc")}
          </p>
          <div className="rd-rule mt-7 h-[3px] w-[86px] rounded bg-gradient-to-r from-[#dbb671] to-transparent" />
        </div>
      </div>

      {/* ---------- Info cards + form ---------- */}
      <div className="py-12 rd-wrap md:py-16">
        <div className="grid items-start grid-cols-1 gap-8 rd-contact-grid lg:grid-cols-2 lg:gap-10">
          <div>
            <Reveal>
              <h2 className="mb-8 text-3xl font-extrabold leading-snug text-[#1c2433]">
                <span
                  dangerouslySetInnerHTML={{ __html: t("contact_sub_title") }}
                />
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 gap-5 rd-info-cards sm:grid-cols-2">
              {infoCards.map((card, i) => (
                <Reveal key={card.title} delay={i * 0.07}>
                  <div className="rd-info-card h-full rounded-[18px] border border-[#e7e0cf] bg-white p-6 transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(11,18,32,0.13)]">
                    <div className="mb-4 grid h-[54px] w-[54px] place-items-center rounded-2xl bg-gradient-to-br from-[#111827] to-[#16233d] shadow-[0_14px_28px_rgba(11,18,32,0.28)]">
                      <card.icon
                        className="h-6 w-6 text-[#dbb671]"
                        strokeWidth={1.7}
                      />
                    </div>
                    <h3 className="mb-1.5 text-lg font-bold text-[#1c2433]">
                      {card.title}
                    </h3>
                    <div className="text-[15px] leading-relaxed text-[#5b6472]">
                      {card.body}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <a
                href="https://wa.me/8801711602369"
                target="_blank"
                rel="noopener noreferrer"
                className="rd-btn-wa mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#1faa55] px-7 py-3.5 font-bold text-white shadow-[0_16px_34px_rgba(31,170,85,0.35)] transition hover:-translate-y-0.5"
              >
                <MessageCircle className="w-5 h-5" />
                {tr(
                  "rd_contact_wa_btn",
                  "Chat on WhatsApp",
                  "WhatsApp-এ চ্যাট করুন",
                )}
              </a>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>

        {/* ---------- Map ---------- */}
        <Reveal>
          <div className="rd-map-card group relative mt-14 overflow-hidden rounded-[22px] border border-[#dbb671]/40 bg-[#0b1220] shadow-[0_30px_60px_rgba(11,18,32,0.30)]">
            <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2 shadow-lg backdrop-blur transition-opacity duration-500 group-hover:opacity-0">
              <span className="relative flex w-3 h-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#dbb671] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#dbb671]" />
              </span>
              <span className="max-w-[70vw] truncate text-sm font-bold text-gray-800">
                {t("footer_address")}
              </span>
            </div>
            <iframe
              src={MAP_SRC}
              width="100%"
              height="380"
              className="block w-full grayscale-[35%] sepia-[12%] transition duration-700 group-hover:grayscale-0 group-hover:sepia-0"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              title="Office Location"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm rd-map-foot text-white/80">
              <span>
                <b className="text-[#dbb671]">
                  Advocate Shamiul Islam Prince &amp; Associates
                </b>
                {" — "}
                {t("footer_address")}
              </span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Advocate+Shamiul+Islam+Prince+%26+Associates+Dhaka"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#dbb671] transition hover:text-white"
              >
                {tr(
                  "rd_contact_directions",
                  "Get directions →",
                  "দিকনির্দেশনা দেখুন →",
                )}
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      {/* ---------- Ask experts (preserved) ---------- */}
      <div className="bg-[#faf7f0] py-4">
        <Ask />
      </div>
    </section>
  );
}
