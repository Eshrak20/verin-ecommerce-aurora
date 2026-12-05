import { useSettings } from "@/hooks/useSettings";
import { Link } from "react-router";
import BrandImage from "./BrandImage";

const Logo = () => {
  const { companyName, logoUrl } = useSettings();

  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <BrandImage
        src={logoUrl}
        alt={companyName || "Company logo"}
        className="size-10 rounded-xl shadow-md shadow-primary/8 transition-transform group-hover:scale-105"
      />

      {companyName && (
        <span className="text-2xl font-semibold leading-tight tracking-tight text-foreground">
          {companyName}
        </span>
      )}
    </Link>
  );
};

export default Logo;