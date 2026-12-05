import FooterDetailSkeleton from "@/components/skeletons/FooterDetailSkeleton";
import { useGetFooterDetailsQuery } from "@/redux/api";
import type { FooterDetailItem } from "@/types";
import { useEffect } from "react";
import { useParams } from "react-router";
import FooterDetailContent from "./FooterDetailContent";

const FooterDetails = () => {
  const slug = useParams<{ slug: string }>().slug;
  const { data, isLoading } = useGetFooterDetailsQuery(slug as string);
  const serviceData: FooterDetailItem | undefined = data?.data;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  if (isLoading) {
    return <FooterDetailSkeleton />;
  }

  if (!serviceData) {
    return (
      <div className="flex items-center justify-center min-h-100 text-gray-400">
        No data found
      </div>
    );
  }

  return <FooterDetailContent details={serviceData} />;
};

export default FooterDetails;