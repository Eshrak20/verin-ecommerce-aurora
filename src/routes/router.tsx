import Error from "@/components/shared/Error";
import FooterDetails from "@/components/shared/footer/FooterDetails";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import MainLayout from "@/layouts/MainLayout";
import ForgotPassword from "@/pages/authentication/ForgotPassword";
import Login from "@/pages/authentication/Login";
import Register from "@/pages/authentication/Register";
import ResetPassword from "@/pages/authentication/ResetPassword";
import VerifyOtp from "@/pages/authentication/VerifyOtp";
import GoogleAuthCallback from "@/pages/authentication/GoogleAuthCallback";
import DashboardHome from "@/pages/dashboard/DashboardHome";
import MyCart from "@/pages/dashboard/MyCart";
import MyOrders from "@/pages/dashboard/MyOrders";
import MyProfile from "@/pages/dashboard/MyProfile";
import MyWishlist from "@/pages/dashboard/MyWishlist";
import OrderDetails from "@/pages/dashboard/OrderDetails";
import Checkout from "@/pages/main/Checkout"; // অথবা আপনার চেকআউট ফাইলের সঠিক পাথ
import Home from "@/pages/main/home/Home";
import PaymentFailed from "@/pages/main/PaymentFailed";
import ProductDetails from "@/pages/main/product-details/ProductDetails";
import ProductListMain from "@/pages/main/product-list/ProductListMain";
import SearchResults from "@/pages/main/SearchResults";
import TrackOrder from "@/pages/main/TrackOrder";
import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./ProtectedRoute";
import PublicOnlyRoute from "./PublicOnlyRoute";

export const router = createBrowserRouter([
  {
    path: "auth/google/callback",
    Component: GoogleAuthCallback,
  },
  {
    path: "/",
    Component: MainLayout,
    errorElement: <Error />,
    children: [
      { path: "track-order", Component: TrackOrder },
      { path: "track-order/:orderId", Component: TrackOrder },
      { path: "cart", Component: MyCart },
      { path: "dashboard/my-wishlist", Component: MyWishlist },
      { path: "checkout", Component: Checkout },
      { path: "payment/failed", Component: PaymentFailed },
      { path: "payment/cancelled", Component: PaymentFailed },
      { path: "payment/processing", Component: PaymentFailed },
      { path: "payment/success", Component: PaymentFailed },
      {
        index: true,
        Component: Home,
      },
      {
        path: "/search-results",
        Component: SearchResults
      },
      {
        path: "/:categorySlug",
        Component: ProductListMain,
      },
      {
        path: "/:categorySlug/:subcategorySlug",
        Component: ProductListMain,
      },
      {
        path: "/:categorySlug/:subcategorySlug/:brandSlug",
        Component: ProductListMain,
      },
      {
        path: "products/:categorySlug/:slug",
        Component: ProductDetails,
      },
      {
        path: "products/:categorySlug/:subcategorySlug/:slug",
        Component: ProductDetails,
      },
      {
        path: "products/:categorySlug/:subcategorySlug/:brandSlug/:slug",
        Component: ProductDetails,
      },
      {
        path: "footer/:slug",
        Component: FooterDetails,
      },
    ],
  },

  {
    Component: PublicOnlyRoute,
    children: [
      {
        Component: AuthLayout,
        children: [
          {
            path: "login",
            Component: Login,
          },
          {
            path: "forgot-password",
            Component: ForgotPassword,
          },
          {
            path: "reset-password",
            Component: ResetPassword,
          },
          {
            path: "register",
            Component: Register,
          },
          {
            path: "register/verify-otp",
            Component: VerifyOtp,
          },
        ],
      },
    ],
  },

  {
    Component: ProtectedRoute,
    children: [
      {
        Component: DashboardLayout,
        children: [
          {
            path: "dashboard",
            Component: DashboardHome,
          },
          {
            path: "dashboard/my-profile",
            Component: MyProfile,
          },
          {
            path: "dashboard/my-cart",
            Component: MyCart,
          },
          {
            path: "dashboard/my-orders",
            Component: MyOrders,
          },
          {
            path: "dashboard/my-orders/:orderNumber",
            Component: OrderDetails,
          },
        ],
      },
    ],
  },

  {
    path: "*",
    Component: Error,
  },
]);
