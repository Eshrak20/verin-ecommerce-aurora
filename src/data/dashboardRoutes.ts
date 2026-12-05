// src/data/dashboardRoutes.ts
import { Bookmark, LayoutDashboard, PackageCheck, ShoppingCart, UserRound, type LucideIcon } from "lucide-react";

export interface DashboardRoute {
    label: string;
    to: string;
    icon: LucideIcon;
}

export const dashboardRoutes: DashboardRoute[] = [
    {
        label: "Overview",
        to: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "My Profile",
        to: "/dashboard/my-profile",
        icon: UserRound,
    },
    {
        label: "My Orders",
        to: "/dashboard/my-orders",
        icon: PackageCheck,
    },
    {
        label: "My Wishlist",
        to: "/dashboard/my-wishlist",
        icon: Bookmark,
    },
    {
        label: "My Cart",
        to: "/dashboard/my-cart",
        icon: ShoppingCart,
    },
];