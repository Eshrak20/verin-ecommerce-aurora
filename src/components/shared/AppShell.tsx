import BrandFavicon from "@/components/shared/BrandFavicon";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { RouterProvider } from "react-router";
import { router } from "@/routes/router";
import AuthBootstrap from "@/components/auth/AuthBootstrap";
import { NotificationProvider } from "@/components/notifications/NotificationProvider";

const AppShell = () => {
  return (
    <>
      <BrandFavicon />
      <ScrollReveal />
      <AuthBootstrap>
        <NotificationProvider>
          <RouterProvider router={router} />
        </NotificationProvider>
      </AuthBootstrap>
    </>
  );
};

export default AppShell;
