import BrandFavicon from "@/components/shared/BrandFavicon";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { RouterProvider } from "react-router";
import { router } from "@/routes/router";

const AppShell = () => {
  return (
    <>
      <BrandFavicon />
      <ScrollReveal />
      <RouterProvider router={router} />
    </>
  );
};

export default AppShell;
