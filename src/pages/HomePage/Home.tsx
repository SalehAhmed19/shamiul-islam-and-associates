import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";
import { images } from "@/assets/assets";
import Faq from "../../components/ui/Accordants/Faq";
import Ask from "./Ask";
import Banner from "./Banner";
import FreeConsulForm from "./FreeConsulForm";
import HeadOfLegal from "./HeadOfLegal";
import LegalExcellence from "./LegalExcellence";
import OurAssociates from "./OurAssociates";
import OurBlogs from "./OurBlogs";
import Services from "./Services";

/**
 * Home — redesign package (Part B).
 * Section order preserved from the original Home.tsx; Message remains
 * rendered inside Services (as before). SEO added via the existing
 * SEO/Helmet component (the original page had none).
 */
export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="rd-page bg-[#0b1220]">
      <SEO
        title={`${t("nav_logo")} | ${t("banner_title")}`}
        description={t("banner_description")}
        image={images.hero}
        url="https://advprince.com/"
      />
      <Banner />
      <Services />
      <HeadOfLegal />
      <Ask />
      <OurAssociates />
      <LegalExcellence />
      <FreeConsulForm />
      <Faq />
      <OurBlogs />
    </div>
  );
}
