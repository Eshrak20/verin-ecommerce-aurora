import SectionHeader from "@/components/common/SectionHeader";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { useGetHomeMaterialQuery } from "@/redux/api";
import FeaturedCategories from "./FeaturedCategories";
import FeaturedProducts from "./FeaturedProducts";
import HomeBanner from "./HomeBanner";
import StorePromo from "./StorePromo";
import FlashSale from "./flash-sale/FlashSale";

const Home = () => {
  const { data: homeSectionData, isLoading: homeSectionLoading } =
    useGetHomeMaterialQuery();

  if (homeSectionLoading) {
    return <BrandLoadingScreen />;
  }

  return (
    <div className="w-full">

      <HomeBanner banners={homeSectionData?.data.banners ?? []} />
      <FeaturedCategories categories={homeSectionData?.data.categories ?? []} />
      <StorePromo />
      {/* <FlashSale flash_sale={homeSectionData?.data.flash_sale} /> */}

      {/* Featured products segment */}
      <SectionHeader title="Featured">
        <FeaturedProducts products={homeSectionData?.data.featured_products ?? []} />
      </SectionHeader>

      {homeSectionData?.data.flash_sale && (
        <FlashSale flashSale={homeSectionData.data.flash_sale} />
      )}

      {/* Best sale products segment */}
      <SectionHeader title="Best Sale">
        <FeaturedProducts products={homeSectionData?.data.best_sale ?? []} />
      </SectionHeader>

      {/* New arrival products segment */}
      <SectionHeader title="New Arrival">
        <FeaturedProducts products={homeSectionData?.data.new_arrivals ?? []} />
      </SectionHeader>

    </div>
  );
};

export default Home;
