import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import ReactPlayer from "react-player";
import { ArrowLeft, ArrowRight, CalendarDays, User } from "lucide-react";
import { useGetBlog } from "../../hooks/useGetBlog";
import { useGetBlogs } from "../../hooks/useGetBlogs";
import BlogsPageLoading from "@/components/ui/Loadings/BlogsPageLoading";
import SEO from "@/components/SEO";
import ShareButtons from "@/components/ShareButtons";
import Reveal from "../../components/redesign/Reveal";
import SectionHeading from "../../components/redesign/SectionHeading";
import TiltCard from "../../components/redesign/TiltCard";

/* Redesign (Part C). Route preserved: /blogs/:id where :id is the slug
   (backend getSingleBlog accepts id OR slug). SEO/Helmet JSON-LD,
   DOMPurify, ShareButtons and relatedVideoLink embed kept from original.
   The unused read-only TipTap editor instance was dropped (content was
   already rendered via sanitized HTML, never via the editor). */

const stripHtml = (html: unknown): string =>
  typeof html === "string"
    ? html
        .replace(/<[^>]*>?/gm, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";

export default function Blog() {
  const { t, i18n } = useTranslation();
  const bn = i18n.language?.startsWith("bn");
  const tr = (key: string, en: string, bnText: string) =>
    t(key, { defaultValue: bn ? bnText : en });

  const params = useParams();
  const { blog, loading } = useGetBlog(params.id as string);
  const { blogs } = useGetBlogs();

  if (loading) return <BlogsPageLoading />;
  if (!blog)
    return (
      <div className="max-w-3xl px-4 py-20 mx-auto text-center rd-empty">
        <p className="text-lg text-[#5b6472]">
          {tr("rd_blog_not_found", "Blog not found.", "ব্লগটি পাওয়া যায়নি।")}
        </p>
        <Link
          to="/blogs"
          className="mt-5 inline-flex items-center gap-2 font-bold text-[#c49a4a] hover:text-[#1c2433]"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("rd_back_to_blogs", "Back to all blogs", "সব ব্লগে ফিরে যান")}
        </Link>
      </div>
    );

  const sanitizedContent = DOMPurify.sanitize(
    typeof blog.content === "string" ? blog.content : "",
  );
  const plainTextDescription =
    stripHtml(blog.content).substring(0, 160) + "...";
  const currentUrl = window.location.href;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    image: [blog.image?.url],
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt,
    author: [
      {
        "@type": "Person",
        name: blog.author || "Advocate Shamiul Islam",
        url: "https://advprince.com",
      },
    ],
  };

  // Related: same category first, then the rest; never the current post.
  const others = (blogs ?? []).filter(
    (b) => b._id !== blog._id && b.slug !== blog.slug,
  );
  const related = [
    ...others.filter((b) => b.category && b.category === blog.category),
    ...others.filter((b) => !b.category || b.category !== blog.category),
  ].slice(0, 3);

  return (
    <section className="bg-white rd-page">
      <SEO
        title={`${blog.title} | Adv Prince`}
        description={plainTextDescription}
        image={blog.image?.url || ""}
        url={currentUrl}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* ---------- Banner ---------- */}
      <div className="rd-banner relative overflow-hidden bg-[#0b1220] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_380px_at_86%_0%,rgba(219,182,113,0.20),transparent_60%)]" />
        <div className="relative rd-wrap py-14 md:py-16">
          <nav className="mb-4 text-sm rd-crumb text-white/70">
            <Link to="/" className="transition hover:text-[#dbb671]">
              {t("nav_home")}
            </Link>
            <span className="mx-2">/</span>
            <Link to="/blogs" className="transition hover:text-[#dbb671]">
              {t("page_title_blogs")}
            </Link>
            <span className="mx-2">/</span>
            <b className="font-semibold text-[#dbb671]">{t("blog_details")}</b>
          </nav>
          <h1 className="bangla rd-banner-title max-w-[920px] text-[clamp(28px,4.4vw,44px)] font-extrabold leading-tight">
            {blog.title}
          </h1>
          <div className="rd-rule mt-6 h-[3px] w-[86px] rounded bg-gradient-to-r from-[#dbb671] to-transparent" />
        </div>
      </div>

      {/* ---------- Article ---------- */}
      <article className="max-w-4xl px-4 py-10 mx-auto rd-article-wrap md:py-14">
        <Link
          to="/blogs"
          className="rd-back-link mb-7 inline-flex items-center gap-2 font-bold text-[#c49a4a] transition hover:-translate-x-1 hover:text-[#1c2433]"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr("rd_back_to_blogs", "Back to all blogs", "সব ব্লগে ফিরে যান")}
        </Link>

        {blog.image?.url && (
          <Reveal>
            <div className="rd-article-hero mb-8 overflow-hidden rounded-[22px] border border-[#e7e0cf] shadow-[0_24px_50px_rgba(11,18,32,0.14)]">
              <img
                src={blog.image.url}
                alt={blog.title}
                className="object-cover w-full aspect-video"
              />
            </div>
          </Reveal>
        )}

        <div className="rd-article-meta mb-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-[#5b6472]">
          {blog.category && (
            <span className="rounded-full bg-[#111827] px-4 py-1 text-[13.5px] font-bold text-[#dbb671]">
              {blog.category}
            </span>
          )}
          <span className="bangla inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-[#c49a4a]" /> {blog.author}
          </span>
          <span className="bangla inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-[#c49a4a]" /> {blog.date}
          </span>
        </div>

        <div
          className="bangla rd-article-body blog-content space-y-5 text-justify text-base leading-[1.9] text-[#333c4d] md:text-lg [&_a]:font-semibold [&_a]:text-[#c49a4a] [&_h2]:mt-9 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-[#1c2433] [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#1c2433] [&_img]:rounded-2xl [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-[#1c2433]"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />

        {blog.relatedVideoLink && (
          <div className="mt-12 border-t border-[#e7e0cf] pt-9">
            <h3 className="bangla mb-5 text-xl font-bold text-[#1c2433] md:text-2xl">
              {tr(
                "rd_watch_video",
                "Watch the detailed video on this topic",
                "এই বিষয়ে বিস্তারিত ভিডিও দেখুন",
              )}
            </h3>
            <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-black shadow-[0_24px_50px_rgba(11,18,32,0.25)]">
              <ReactPlayer
                src={blog.relatedVideoLink}
                width="100%"
                height="100%"
                controls
                className="absolute top-0 left-0"
              />
            </div>
          </div>
        )}

        {/* ---------- Share + consult ---------- */}
        <div className="rd-share-row mt-10 border-t border-[#e7e0cf] pt-7">
          <ShareButtons
            title={blog.title}
            id={blog._id as string}
            type="blog"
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

      {/* ---------- Related blogs ---------- */}
      {related.length > 0 && (
        <section className="bg-[#faf7f0] py-14 md:py-20">
          <div className="rd-wrap">
            <SectionHeading
              eyebrow={tr("rd_read_more_kicker", "Read more", "আরও পড়ুন")}
              title={tr("rd_related_blogs", "Related blogs", "সংশ্লিষ্ট ব্লগ")}
              align="center"
            />
            <div className="grid grid-cols-1 gap-6 mt-10 rd-grid3 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {related.map((b, i) => (
                <Reveal key={b._id ?? b.slug ?? i} delay={i * 0.08}>
                  <TiltCard className="h-full">
                    <article className="rd-blog-card group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e7e0cf] bg-white transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_55px_rgba(11,18,32,0.16)]">
                      <Link
                        to={`/blogs/${b.slug || b._id || ""}`}
                        className="relative block overflow-hidden"
                      >
                        {b.image?.url ? (
                          <img
                            src={b.image.url}
                            alt={b.title}
                            loading="lazy"
                            className="h-[205px] w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="h-[205px] w-full bg-[radial-gradient(420px_240px_at_80%_0%,rgba(219,182,113,0.35),transparent_62%),linear-gradient(155deg,#111827,#16233d)]" />
                        )}
                        {b.category && (
                          <span className="absolute left-3.5 top-3.5 rounded-full border border-[#dbb671]/60 bg-[#0b1220]/90 px-3.5 py-1 text-[13px] font-bold text-[#dbb671]">
                            {b.category}
                          </span>
                        )}
                      </Link>
                      <div className="flex flex-col flex-1 p-6">
                        <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#c49a4a]">
                          <CalendarDays className="w-4 h-4" /> {b.date}
                        </p>
                        <h3 className="bangla text-xl font-bold leading-snug text-[#1c2433]">
                          <Link
                            to={`/blogs/${b.slug || b._id || ""}`}
                            className="transition hover:text-[#c49a4a]"
                          >
                            {b.title}
                          </Link>
                        </h3>
                        <Link
                          to={`/blogs/${b.slug || b._id || ""}`}
                          className="mt-auto inline-flex items-center gap-2 pt-4 font-bold text-[#c49a4a] transition hover:text-[#1c2433]"
                        >
                          {tr("rd_read_more", "Read more", "বিস্তারিত পড়ুন")}
                          <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" />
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
