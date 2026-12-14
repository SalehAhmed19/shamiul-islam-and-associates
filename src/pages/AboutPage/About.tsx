import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";
import { images } from "@/assets/assets";
import Faq from "../../components/ui/Accordants/Faq";
import OurAssociates from "../HomePage/OurAssociates";
import AboutContent from "./AboutContent";
import Header from "./Header";
import Stats from "./Stats";

/**
 * About — redesign package (Part B).
 * Section order preserved: Header → AboutContent → OurAssociates →
 * Stats → Faq. Uses the restyled local Header (same props as before).
 * SEO added via the existing SEO/Helmet component.
 */
export default function About() {
  const { t } = useTranslation();

  return (
    <div className="rd-page bg-[#0b1220]">
      <SEO
        title={`${t("page_title_about")} | ${t("nav_logo")}`}
        description={t("about_content_text")}
        image={images.Header}
        url="https://advprince.com/about"
      />
      <Header title="page_title_about" image={images.Header} />
      <AboutContent />
      <OurAssociates />
      <Stats />
      <Faq />
    </div>
  );
}
