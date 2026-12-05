import { useAppSelector } from "@/redux/hooks";
import { getStorageUrl } from "@/lib/utils";
import { useEffect } from "react";

const BrandFavicon = () => {
  const brand = useAppSelector((state) => state.settings.brand);
  const favicon = getStorageUrl(brand?.favicon || brand?.logo);
  const companyName = brand?.company_name?.trim();

  useEffect(() => {
    document.title = companyName || "Store";

    let faviconLink = document.querySelector<HTMLLinkElement>(
      'link[rel~="icon"]',
    );

    if (!favicon) {
      faviconLink?.remove();
      return;
    }

    if (!faviconLink) {
      faviconLink = document.createElement("link");
      faviconLink.rel = "icon";
      document.head.appendChild(faviconLink);
    }

    faviconLink.href = favicon;

    faviconLink.removeAttribute("type");
  }, [companyName, favicon]);

  return null;
};

export default BrandFavicon;