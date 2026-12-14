import { useTranslation } from "react-i18next";
import Reveal from "@/components/redesign/Reveal";
import ScalesAnimation from "@/components/redesign/ScalesAnimation";
import SectionHeading from "@/components/redesign/SectionHeading";

/**
 * About content — firm overview (original bilingual copy preserved
 * verbatim, incl. the Facebook link) + milestone timeline + scales motif.
 *
 * Timeline: only the 2014 founding year is documented in the existing
 * copy, so later milestones are deliberately NOT given invented years —
 * they are numbered steps ending at "Today". New rd_timeline_* keys
 * (bn+en in the Part B report) let the chamber add real years later.
 */
export default function AboutContent() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language === "bn";

  const timeline = [
    {
      marker: "2014",
      title: t("rd_timeline_1_title", {
        defaultValue: "The Chamber Is Founded",
      }),
      text: t("rd_timeline_1_text", {
        defaultValue:
          "Advocate Md. Shamiul Islam establishes the chamber in Dhaka with a commitment to clear, trustworthy legal service.",
      }),
    },
    {
      marker: "02",
      title: t("rd_timeline_2_title", {
        defaultValue: "Northern University Bangladesh (NUB)",
      }),
      text: t("rd_timeline_2_text", {
        defaultValue:
          "A strong academic foundation from Northern University Bangladesh shapes the chamber's research-driven approach to every case.",
      }),
    },
    {
      marker: "03",
      title: t("rd_timeline_3_title", {
        defaultValue: "Dhaka Bar Association Leadership",
      }),
      text: t("rd_timeline_3_text", {
        defaultValue:
          "Active service in the Dhaka Bar Association deepens the chamber's standing within the legal community.",
      }),
    },
    {
      marker: t("rd_timeline_today", { defaultValue: "Today" }),
      title: t("rd_timeline_4_title", {
        defaultValue: "A Full-Service Law Firm",
      }),
      text: t("rd_timeline_4_text", {
        defaultValue:
          "Today the chamber serves businesses and individuals within and beyond the borders of Bangladesh — civil, criminal, corporate, family, banking and cyber law under one roof.",
      }),
    },
  ];

  return (
    <section
      className={`rd-section overflow-hidden bg-[#faf8f3] py-20 md:py-28 ${
        bn ? "font-bengali" : "font-english"
      }`}
    >
      <div className="px-5 mx-auto max-w-7xl sm:px-8">
        <div className="grid items-start gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <div className="h-36 w-36 sm:h-44 sm:w-44" aria-hidden="true">
                <ScalesAnimation />
              </div>
              <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight text-[#0b1220] sm:text-4xl lg:text-5xl">
                {bn ? "আমাদের সম্পর্কে" : "Firm Overview"}
              </h2>
              <div className="mt-6 h-1 w-16 rounded-full bg-[#dbb671]" />
              <p className="mt-6 max-w-md leading-[1.9] text-slate-600">
                {t("footer_desc")}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="rounded-[1.75rem] border border-slate-200/80 bg-white p-7 shadow-sm sm:p-10">
              <p className="text-lg leading-[1.9] text-slate-600 md:text-justify">
                {i18n.language === "en" ? (
                  <>
                    Established in 2014 by{" "}
                    <a
                      href="https://www.facebook.com/adv.prince.islam/"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#0b1220] underline decoration-[#dbb671] decoration-2 underline-offset-4 transition hover:text-[#b8914f]"
                    >
                      Advocate Md. Shamiul Islam
                    </a>
                    , this Law Chamber has swiftly emerged as one of the top law
                    firms in Dhaka, Bangladesh. Over the years, our chamber has
                    garnered a strong reputation as a premier full-service law
                    firm for its exceptional legal counselling, documentation
                    and representation in and out of the Courtroom. Our team of
                    highly skilled and dedicated lawyers, including company
                    lawyers, corporate lawyers, civil lawyers, and criminal
                    defence lawyers, are renowned for their unwavering
                    determination, hard work, and consistent delivery of the
                    best legal aid to businesses and individuals within and
                    beyond the borders of Bangladesh.
                  </>
                ) : (
                  <>
                    ২০১৪ সালে{" "}
                    <a
                      href="https://www.facebook.com/adv.prince.islam/"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#0b1220] underline decoration-[#dbb671] decoration-2 underline-offset-4 transition hover:text-[#b8914f]"
                    >
                      অ্যাডভোকেট মো. সামিউল ইসলাম
                    </a>
                    -এর হাত ধরে প্রতিষ্ঠিত এই ল চেম্বারটি দ্রুত বাংলাদেশের ঢাকার
                    শীর্ষস্থানীয় ল ফার্মগুলোর মধ্যে একটি হিসেবে আত্মপ্রকাশ
                    করেছে। বছরের পর বছর ধরে, আমাদের চেম্বার আদালতের ভেতরে এবং
                    বাইরে ব্যতিক্রমী আইনি পরামর্শ, নথিপত্র এবং প্রতিনিধিত্বের
                    জন্য একটি প্রধান পূর্ণ-পরিষেবা ল ফার্ম হিসেবে শক্তিশালী
                    খ্যাতি অর্জন করেছে। আমাদের অত্যন্ত দক্ষ এবং নিবেদিত
                    আইনজীবীদের দল, যার মধ্যে কোম্পানি আইনজীবী, কর্পোরেট আইনজীবী,
                    দেওয়ানি আইনজীবী এবং ফৌজদারি প্রতিরক্ষা আইনজীবী রয়েছেন,
                    তারা তাদের অটল সংকল্প, কঠোর পরিশ্রম এবং বাংলাদেশের সীমানার
                    ভেতরে ও বাইরে ব্যবসা এবং ব্যক্তিদের সর্বোত্তম আইনি সহায়তা
                    প্রদানের জন্য সুপরিচিত।
                  </>
                )}
              </p>
            </div>
          </Reveal>
        </div>

        {/* Milestone timeline */}
        <div className="mt-24 md:mt-32">
          <SectionHeading
            align="center"
            eyebrow={t("page_title_about")}
            title={t("rd_timeline_heading", { defaultValue: "Our Journey" })}
            subtitle={t("rd_timeline_subtitle", {
              defaultValue:
                "From a single chamber in 2014 to a full-service law firm trusted across Bangladesh and beyond.",
            })}
          />

          <ol className="relative max-w-4xl mx-auto mt-16">
            <span
              className="absolute bottom-2 left-6 top-2 w-px bg-gradient-to-b from-[#dbb671] via-[#dbb671]/40 to-transparent sm:left-1/2"
              aria-hidden="true"
            />
            {timeline.map((item, idx) => {
              const left = idx % 2 === 0;
              return (
                <li
                  key={item.title}
                  className={`relative mb-12 pl-16 last:mb-0 sm:w-1/2 sm:pl-0 ${
                    left ? "sm:pr-14 sm:text-right" : "sm:ml-auto sm:pl-14"
                  }`}
                >
                  <span
                    className={`absolute top-1 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#dbb671] bg-[#0b1220] text-[11px] font-extrabold uppercase tracking-wide text-[#dbb671] shadow-lg ${
                      left
                        ? "left-0 sm:-right-6 sm:left-auto"
                        : "left-0 sm:-left-6"
                    }`}
                  >
                    {item.marker}
                  </span>
                  <Reveal>
                    <div className="p-6 transition-shadow bg-white border shadow-sm rounded-3xl border-slate-200/80 hover:shadow-lg sm:p-7">
                      <h3 className="text-xl font-extrabold tracking-tight text-[#0b1220]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 leading-relaxed text-slate-600">
                        {item.text}
                      </p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
