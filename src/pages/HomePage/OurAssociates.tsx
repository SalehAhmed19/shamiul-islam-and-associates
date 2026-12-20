import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetAssociates } from "@/hooks/useGetAssociates";
import type { AssociatesInterface } from "@/Interfaces/AccociatesInterface";
import Reveal from "@/components/redesign/Reveal";
import SectionHeading from "@/components/redesign/SectionHeading";

/**
 * Associates — BIG 3:4 portrait cards.
 * Data: RTK hook useGetAssociates(). The static
 * /shamiul-islam-and-associates.associates.json list is ONLY a fallback
 * while the API list is empty; once the API returns associates, that list
 * REPLACES the static one (never merged with it). Either list is deduped
 * by id and by normalised name, so the same person can never render twice
 * (homepage previously showed 11 cards with 3 names duplicated).
 * First associate (principal) is featured large, the rest in a grid.
 * sliceNumber prop preserved (used by other pages).
 */

function associateId(associate: AssociatesInterface): string {
  const raw = associate._id as unknown;
  if (typeof raw === "string") return raw.trim();
  // Static JSON exported from MongoDB has _id: { $oid: "..." }.
  if (raw && typeof raw === "object" && "$oid" in raw) {
    return String((raw as { $oid: unknown }).$oid).trim();
  }
  return "";
}

function normaliseName(name?: string): string {
  return (name ?? "")
    .toLowerCase()
    .replace(/[.\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function dedupeAssociates(
  list: AssociatesInterface[],
): AssociatesInterface[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  return list.filter((associate) => {
    const id = associateId(associate);
    const name = normaliseName(associate.name);
    if ((id && seenIds.has(id)) || (name && seenNames.has(name))) {
      return false;
    }
    if (id) seenIds.add(id);
    if (name) seenNames.add(name);
    return true;
  });
}

function PortraitCard({
  associate,
  featured = false,
}: {
  associate: AssociatesInterface;
  featured?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] bg-[#0b1220] shadow-lg transition-shadow duration-300 hover:shadow-2xl">
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        {associate.image?.url ? (
          <img
            src={associate.image.url}
            alt={associate.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#111a2e] text-6xl font-extrabold text-[#dbb671]/60">
            {associate.name?.charAt(0) ?? "?"}
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/25 to-transparent"
          aria-hidden="true"
        />
        <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#dbb671] transition-transform duration-500 group-hover:scale-x-100" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
          {associate.position && (
            <p className="inline-block rounded-full border border-[#dbb671]/50 bg-[#0b1220]/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#dbb671] backdrop-blur">
              {t(associate.position)}
            </p>
          )}
          <h3
            className={`mt-3 font-extrabold leading-snug tracking-tight ${
              featured ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
            }`}
          >
            {associate.name}
          </h3>
          {associate.court && (
            <p className="mt-1.5 text-sm font-medium text-slate-300">
              {t(associate.court)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function OurAssociates({
  sliceNumber,
}: {
  sliceNumber?: number;
}) {
  const { t, i18n } = useTranslation();
  const { associates } = useGetAssociates();
  const [staticAssociate, setStaticAssociate] = useState<AssociatesInterface[]>([]);

  useEffect(() => {
    fetch("/shamiul-islam-and-associates.associates.json")
      .then((res) => res.json())
      .then((data) => setStaticAssociate(data))
      .catch(() => setStaticAssociate([]));
  }, []);

  // API list replaces the static fallback — never merge the two.
  // `loading` alone is not the switch: it flips false before/after data
  // arrives in some paths, which is how static + API cards mixed.
  const list = dedupeAssociates(
    associates.length > 0 ? associates : staticAssociate,
  );
  const rest = list.slice(1, sliceNumber ? sliceNumber : list.length);

  return (
    <section
      className={`rd-section overflow-hidden bg-white py-20 md:py-28 ${
        i18n.language === "bn" ? "font-bengali" : "font-english"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          align="center"
          eyebrow={t("nav_associates")}
          title={t("associates_heading")}
          subtitle={t("associates_subtitle")}
        />

        {list.length === 0 ? (
          <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-[1.75rem] bg-slate-200/70" />
            ))}
          </div>
        ) : (
          <>
            {/* Principal — featured big portrait */}
            <Reveal>
              <div className="mx-auto mt-14 w-full max-w-md sm:max-w-lg">
                <PortraitCard associate={list[0]} featured />
              </div>
            </Reveal>

            {/* Rest of the team */}
            {rest.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:gap-10">
                {rest.map((associate, index) => (
                  <Reveal key={associateId(associate) || `${associate.name}-${index}`}>
                    <PortraitCard associate={associate} />
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
