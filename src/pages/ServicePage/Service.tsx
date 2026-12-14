import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";
import { images } from "@/assets/assets";
import Header from "@/components/ui/Header/Header";
import Faq from "../../components/ui/Accordants/Faq";
import PracticeArea from "./PracticeArea";
import ServiceContent from "./ServiceContent";
import Steps from "./Steps";

/**
 * Services — redesign package (Part B).
 * Section order preserved: Header → ServiceContent → Steps →
 * PracticeArea (6 detailed practice areas) → Faq accordion
 * (existing Faq component + FaqData faq_* keys).
 * SEO added via the existing SEO/Helmet component.
 */
export default function Service() {
  const { t } = useTranslation();

  return (
    <section className="rd-page flex min-h-screen flex-col bg-[#0b1220]">
      <SEO
        title={`${t("page_title_services")} | ${t("nav_logo")}`}
        description={t("practice_area_subtitle")}
        image={images.serviceHeader}
        url="https://advprince.com/services"
      />
      <Header title="page_title_services" image={images.serviceHeader} />
      <ServiceContent />
      <Steps />
      <PracticeArea />
      <Faq />
    </section>
  );
}
