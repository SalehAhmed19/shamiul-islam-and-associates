import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useGetBlogs } from "@/hooks/useGetBlogs";
import Reveal from "@/components/redesign/Reveal";
import SectionHeading from "@/components/redesign/SectionHeading";

/**
 * Latest blogs — existing API logic preserved (RTK useGetBlogs, first 3,
 * link to /blogs/:slug). Card restyled inline (image, category, date,
 * title) instead of the old BlogCard.
 */
export default function OurBlogs() {
  const { t, i18n } = useTranslation();
  const { blogs, loading } = useGetBlogs();
  const latest = blogs?.slice(0, 3) ?? [];

  return (
    <section
      className={`rd-section overflow-hidden bg-white py-20 md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          align="center"
          eyebrow={t("nav_blogs")}
          title={t("blogs_heading")}
          subtitle={loading ? t("blogs_loading_subtitle") : t("blogs_subtitle")}
        />

        {loading ? (
          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[16/10] rounded-3xl bg-slate-200/80" />
                <div className="mt-5 h-4 w-1/3 rounded bg-slate-200/80" />
                <div className="mt-3 h-6 w-full rounded bg-slate-200/80" />
                <div className="mt-2 h-6 w-2/3 rounded bg-slate-200/80" />
              </div>
            ))}
          </div>
        ) : latest.length === 0 ? (
          <div className="mx-auto mt-14 max-w-2xl rounded-3xl border border-dashed border-slate-300 px-6 py-12 text-center">
            <p className="italic text-slate-500">
              {t("rd_blogs_empty", {
                defaultValue: "No articles published yet. Check back soon!",
              })}
            </p>
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:gap-10">
            {latest.map((blog) => (
              <Reveal key={blog._id ?? blog.slug}>
                <article className="group flex h-full flex-col">
                  <Link to={`/blogs/${blog.slug || ""}`} className="block">
                    <div className="relative overflow-hidden rounded-3xl bg-[#0b1220] shadow-md">
                      {blog.image?.url ? (
                        <img
                          src={blog.image.url}
                          alt={blog.title}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex aspect-[16/10] w-full items-center justify-center text-5xl font-extrabold text-[#dbb671]/60">
                          {blog.title?.charAt(0) ?? "?"}
                        </div>
                      )}
                      {blog.category && (
                        <span className="absolute left-4 top-4 rounded-full bg-[#dbb671] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0b1220]">
                          {blog.category}
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col px-1 pt-6">
                    {blog.date && (
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                        <span className="h-[3px] w-6 rounded-full bg-[#dbb671]" />
                        <CalendarDays className="h-3.5 w-3.5 text-[#b8914f]" />
                        {blog.date}
                      </p>
                    )}
                    <h3 className="mt-3 line-clamp-2 text-xl font-extrabold leading-snug tracking-tight text-[#0b1220] transition-colors group-hover:text-[#b8914f] sm:text-2xl">
                      <Link to={`/blogs/${blog.slug || ""}`}>{blog.title}</Link>
                    </h3>
                    <Link
                      to={`/blogs/${blog.slug || ""}`}
                      className="mt-auto inline-flex items-center gap-2 border-t border-slate-200/80 pt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#b8914f] transition hover:text-[#0b1220] [margin-top:auto]"
                    >
                      <span className="mt-0">
                        {t("rd_blogs_read_more", { defaultValue: "Read Full Story" })}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link
            to="/blogs"
            className="group inline-flex items-center gap-2 rounded-full border border-[#0b1220]/20 px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-[#0b1220] transition hover:border-[#dbb671] hover:bg-[#dbb671]/10"
          >
            {t("page_title_blogs")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
