import BrandFavicon from "@/components/shared/BrandFavicon";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { RouterProvider } from "react-router";
import { router } from "@/routes/router";
import AuthBootstrap from "@/components/auth/AuthBootstrap";

const AppShell = () => {
  return (
    <>
      <BrandFavicon />
      <ScrollReveal />
      <AuthBootstrap>
        <RouterProvider router={router} />
      </AuthBootstrap>
    </>
  );
};

export default AppShell;
