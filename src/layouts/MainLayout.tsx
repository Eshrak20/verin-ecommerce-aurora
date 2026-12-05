import AdvertisementPopup from "@/components/modals/AdvertisementPopup";
import Footer from "@/components/shared/footer/Footer";
import Navbar from "@/components/shared/navbar";
import { useGetSettingsQuery } from "@/redux/api";
import { Outlet } from "react-router";

const MainLayout = () => {
  useGetSettingsQuery();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="mx-auto min-h-screen w-full max-w-[85%]">
        <Outlet />
      </main>

      <Footer />
      <AdvertisementPopup />
    </div>
  );
};

export default MainLayout;