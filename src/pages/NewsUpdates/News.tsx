import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight, CalendarDays, User } from "lucide-react";
import { useGetSingleNews } from "@/hooks/useGetSingleNews";
import { useGetNews } from "@/hooks/useGetNews";
import BlogsPageLoading from "@/components/ui/Loadings/BlogsPageLoading";
import SEO from "@/components/SEO";
import ShareButtons from "@/components/ShareButtons";
import Reveal from "../../components/redesign/Reveal";
import SectionHeading from "../../components/redesign/SectionHeading";
import TiltCard from "../../components/redesign/TiltCard";

/* Redesign (Part C). Route preserved: /news/:slug (params.slug || params.id,
   as in the original). SEO/Helmet NewsArticle JSON-LD, DOMPurify and
   ShareButtons kept. News model has no category / relatedVideoLink, so no
   category chip or video embed here. Unused read-only TipTap editor dropped. */

const stripHtml = (html: unknown): string =>
  typeof html === "string"
    ? html
        .replace(/<[^>]*>?/gm, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";

export default function News() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language?.startsWith("bn");
  const tr = (key: string, en: string, bnText: string) =>
    t(key, { defaultValue: bn ? bnText : en });

  const params = useParams();
  const { news, loading } = useGetSingleNews(
    (params.slug || params.id) as string,
  );
  const { news: allNews } = useGetNews();

  if (loading) return <BlogsPageLoading />;
  if (!news)
    return (
      <div className="rd-empty mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-lg text-[#5b6472]">
          {tr(
            "rd_news_not_found",
            "News article not found.",
            "নিউজটি পাওয়া যায়নি।",
          )}
        </p>
        <Link
          to="/news"
          className="mt-5 inline-flex items-center gap-2 font-bold text-[#c49a4a] hover:text-[#1c2433]"
        >
          <ArrowLeft className="h-4 w-4" />
          {tr("rd_back_to_news", "Back to all news", "সব নিউজে ফিরে যান")}
        </Link>
      </div>
    );

  const sanitizedContent = DOMPurify.sanitize(
    typeof news.content === "string" ? news.content : "",
  );
  const plainTextDescription =
    stripHtml(news.content).substring(0, 160) + "...";
  const currentUrl = window.location.href;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    image: [news.image?.url],
    datePublished: news.createdAt,
    dateModified: news.updatedAt,
    author: [
      {
        "@type": "Person",
        name: news.author || "Advocate Shamiul Islam",
        url: "https://advprince.com",
      },
    ],
  };

  const related = (allNews ?? [])
    .filter((n) => n._id !== news._id && n.slug !== news.slug)
    .slice(0, 3);

  return (
    <section className="rd-page bg-white">
      <SEO
        title={`${news.title} | Adv Prince`}
        description={plainTextDescription}
        image={news.image?.url || ""}
        url={currentUrl}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* ---------- Banner ---------- */}
      <div className="rd-banner relative overflow-hidden bg-[#0b1220] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_380px_at_86%_0%,rgba(219,182,113,0.20),transparent_60%)]" />
        <div className="rd-wrap relative py-14 md:py-16">
          <nav className="rd-crumb mb-4 text-sm text-white/70">
            <Link to="/" className="transition hover:text-[#dbb671]">
              {t("nav_home")}
            </Link>
            <span className="mx-2">/</span>
            <Link to="/news" className="transition hover:text-[#dbb671]">
              {t("page_title_news")}
            </Link>
            <span className="mx-2">/</span>
            <b className="font-semibold text-[#dbb671]">{t("news_details")}</b>
          </nav>
          <h1 className="bangla rd-banner-title max-w-[920px] text-[clamp(28px,4.4vw,44px)] font-extrabold leading-tight">
            {news.title}
          </h1>
          <div className="rd-rule mt-6 h-[3px] w-[86px] rounded bg-gradient-to-r from-[#dbb671] to-transparent" />
        </div>
      </div>

      {/* ---------- Article ---------- */}
      <article className="rd-article-wrap mx-auto max-w-4xl px-4 py-10 md:py-14">
        <Link
          to="/news"
          className="rd-back-link mb-7 inline-flex items-center gap-2 font-bold text-[#c49a4a] transition hover:-translate-x-1 hover:text-[#1c2433]"
        >
          <ArrowLeft className="h-4 w-4" />
          {tr("rd_back_to_news", "Back to all news", "সব নিউজে ফিরে যান")}
        </Link>

        {news.image?.url && (
          <Reveal>
            <div className="rd-article-hero mb-8 overflow-hidden rounded-[22px] border border-[#e7e0cf] shadow-[0_24px_50px_rgba(11,18,32,0.14)]">
              <img
                src={news.image.url}
                alt={news.title}
                className="aspect-video w-full object-cover"
              />
            </div>
          </Reveal>
        )}

        <div className="rd-article-meta mb-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-[#5b6472]">
          <span className="rounded-full bg-[#111827] px-4 py-1 text-[13.5px] font-bold text-[#dbb671]">
            {tr("rd_news_badge", "News", "নিউজ")}
          </span>
          <span className="bangla inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-[#c49a4a]" /> {news.author}
          </span>
          <span className="bangla inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-[#c49a4a]" /> {news.date}
          </span>
        </div>

        <div
          className="bangla rd-article-body blog-content space-y-5 text-justify text-base leading-[1.9] text-[#333c4d] md:text-lg [&_a]:font-semibold [&_a]:text-[#c49a4a] [&_h2]:mt-9 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#1c2433] [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#1c2433] [&_img]:rounded-2xl [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-[#1c2433]"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />

        <div className="rd-share-row mt-10 border-t border-[#e7e0cf] pt-7">
          <ShareButtons
            title={news.title}
            id={news._id as string}
            type="news"
          />
          <Link
            to="/contact"
            className="rd-btn mt-5 inline-block rounded-full bg-gradient-to-br from-[#dbb671] to-[#c49a4a] px-7 py-3 font-bold text-[#141a26] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(219,182,113,0.45)]"
          >
            {tr(
              "rd_consult_on_topic",
              "Get advice on this topic",
              "এই বিষয়ে পরামর্শ নিন",
            )}
          </Link>
        </div>
      </article>

      {/* ---------- More news ---------- */}
      {related.length > 0 && (
        <section className="bg-[#faf7f0] py-14 md:py-20">
          <div className="rd-wrap">
            <SectionHeading
              eyebrow={tr("rd_read_more_kicker", "Read more", "আরও পড়ুন")}
              title={tr("rd_related_news", "More News", "আরও নিউজ")}
              align="center"
            />
            <div className="rd-grid3 mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {related.map((n, i) => (
                <Reveal key={n._id ?? n.slug ?? i} delay={i * 0.08}>
                  <TiltCard className="h-full">
                    <article className="rd-blog-card group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e7e0cf] bg-white transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_55px_rgba(11,18,32,0.16)]">
                      <Link
                        to={`/news/${n.slug || n._id || ""}`}
                        className="relative block overflow-hidden"
                      >
                        {n.image?.url ? (
                          <img
                            src={n.image.url}
                            alt={n.title}
                            loading="lazy"
                            className="h-[205px] w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="h-[205px] w-full bg-[radial-gradient(420px_240px_at_80%_0%,rgba(219,182,113,0.35),transparent_62%),linear-gradient(155deg,#111827,#16233d)]" />
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col p-6">
                        <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#c49a4a]">
                          <CalendarDays className="h-4 w-4" /> {n.date}
                        </p>
                        <h3 className="bangla text-xl font-bold leading-snug text-[#1c2433]">
                          <Link
                            to={`/news/${n.slug || n._id || ""}`}
                            className="transition hover:text-[#c49a4a]"
                          >
                            {n.title}
                          </Link>
                        </h3>
                        <Link
                          to={`/news/${n.slug || n._id || ""}`}
                          className="mt-auto inline-flex items-center gap-2 pt-4 font-bold text-[#c49a4a] transition hover:text-[#1c2433]"
                        >
                          {tr("rd_read_more", "Read more", "বিস্তারিত পড়ুন")}
                          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </article>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
