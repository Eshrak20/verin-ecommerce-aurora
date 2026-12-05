import BrandImage from "@/components/shared/BrandImage";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { dashboardRoutes } from "@/data/dashboardRoutes";
import { useSettings } from "@/hooks/useSettings";
import { useGetMyProfileQuery } from "@/redux/api";
import { useAppSelector } from "@/redux/hooks";
import { SidebarLeftIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft, CircleUserRound, Menu, Store, X } from "lucide-react";
import { useLayoutEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router";

const DashboardNavigation = () => {
  const location = useLocation();
  const { isMobile, setOpenMobile, state } = useSidebar();
  const { settings } = useSettings();
  const companyName = settings?.company_name?.trim() || "Your store";

  const closeMobileSidebar = () => {
    if (isMobile) setOpenMobile(false);
  };

  // Map route config and calculate active state dynamically
  const navigationItems = dashboardRoutes.map((route) => ({
    ...route,
    isActive: location.pathname === route.to,
  }));

  return (
    <Sidebar collapsible="icon" className="w-[212px]">
      <SidebarHeader
        className={`h-14 shrink-0 flex-row items-center border-b px-4 py-0 ${isMobile ? "justify-between" : ""} ${state === "collapsed" && !isMobile ? "justify-center px-0" : ""
          }`}
      >
        <NavLink
          to="/"
          onClick={closeMobileSidebar}
          className={`flex min-w-0 items-center gap-3 overflow-hidden ${state === "collapsed" && !isMobile ? "justify-center" : ""
            }`}
        >
          <BrandImage
            src={settings?.logo?.light_theme}
            alt={`${companyName} logo`}
            className="size-10 shrink-0 rounded-xl bg-white p-1 object-contain"
          />
          {(state === "expanded" || isMobile) && (
            <span className="truncate text-base font-semibold text-sidebar-foreground">
              {companyName}
            </span>
          )}
        </NavLink>
        {isMobile && (
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setOpenMobile(false)}
            className="grid size-9 shrink-0 place-items-center rounded-xl text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map(({ label, to, icon: Icon, isActive }) => (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton
                    render={<NavLink to={to} onClick={closeMobileSidebar} />}
                    isActive={isActive}
                    tooltip={label}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<NavLink to="/" onClick={closeMobileSidebar} />}
              variant="outline"
              size="lg"
              tooltip="Back to store"
              className="h-auto min-h-12 border-primary/20 bg-background/70 py-2.5 text-foreground shadow-sm transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary group-data-[collapsible=icon]:h-10! group-data-[collapsible=icon]:min-h-0! group-data-[collapsible=icon]:w-10! group-data-[collapsible=icon]:p-0!"
            >
              <Store className="text-primary" />
              {(state === "expanded" || isMobile) && (
                <>
                  <span className="flex min-w-0 flex-col items-start gap-0.5">
                    <span className="font-semibold">Back to store</span>
                    <span className="text-[11px] font-normal text-muted-foreground">
                      Continue shopping
                    </span>
                  </span>
                  <ArrowLeft className="ml-auto size-3.5 text-muted-foreground" />
                </>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

const DashboardLayout = () => {
  const location = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const currentRoute = dashboardRoutes.find((route) => route.to === location.pathname);
  const pageTitle = currentRoute ? currentRoute.label : "Dashboard";

  return (
    <TooltipProvider>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "212px",
          } as React.CSSProperties
        }
      >
        <DashboardNavigation />
        <DashboardContent pageTitle={pageTitle} />
      </SidebarProvider>
    </TooltipProvider>
  );
};

const DashboardContent = ({ pageTitle }: { pageTitle: string }) => {
  const {
    isMobile,
    state,
    openMobile,
    setOpen,
    setOpenMobile,
  } = useSidebar();
  const isCollapsed = state === "collapsed";
  const authUser = useAppSelector((state) => state.auth.user);
  const { data: profileData, isLoading: isProfileLoading } =
    useGetMyProfileQuery();
  const { settings } = useSettings();
  const user = authUser ?? profileData?.data.user;
  const companyName = settings?.company_name?.trim() || "Your store";

  return (
    <SidebarInset className="m-0! min-w-0! rounded-none! shadow-none!">
      <header className="flex min-h-14 shrink-0 items-center gap-2 border-b bg-card px-3 py-2 sm:gap-3 sm:px-4 sm:py-0">
        {!isMobile && (
          <button
            type="button"
            aria-label={isCollapsed ? "Show sidebar" : "Hide sidebar"}
            aria-expanded={!isCollapsed}
            onClick={() => setOpen(isCollapsed)}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-card text-foreground shadow-2xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <HugeiconsIcon icon={SidebarLeftIcon} strokeWidth={2} />
          </button>
        )}
        {isMobile && (
          <button
            type="button"
            aria-label="Open dashboard menu"
            aria-expanded={openMobile}
            onClick={() => setOpenMobile(!openMobile)}
            className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground shadow-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        )}
        {isMobile && (
          <BrandImage
            src={settings?.logo?.light_theme}
            alt={`${companyName} logo`}
            className="size-7 shrink-0 rounded-lg bg-white p-0.5 object-contain"
          />
        )}
        <h1 className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
          {pageTitle}
        </h1>
        {user ? (
          <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2 border-l border-border pl-2.5 sm:gap-3 sm:pl-4">
            <div className="grid size-8 shrink-0 overflow-hidden rounded-full bg-muted text-muted-foreground sm:size-9">
              {user?.profile?.avatar ? (
                <img
                  src={user.profile.avatar ?? undefined}
                  alt={user.name || "User avatar"}
                  className="size-full object-cover"
                />
              ) : (
                <CircleUserRound className="m-auto size-[18px]" strokeWidth={1.8} aria-hidden="true" />
              )}
            </div>
            <div className={`min-w-0 text-left ${isMobile ? "max-w-[30vw]" : ""}`}>
              <p className="truncate text-xs font-semibold leading-4 text-foreground sm:text-sm">
                {user.name}
              </p>
              <p className={`truncate text-[10px] leading-4 text-muted-foreground sm:text-xs ${isMobile ? "block" : "hidden md:block"
                }`}>
                {user.email}
              </p>
            </div>
          </div>
        ) : isProfileLoading ? (
          <div
            aria-hidden="true"
            className="ml-auto flex shrink-0 items-center gap-2 border-l border-border pl-2.5 sm:gap-3 sm:pl-4"
          >
            <Skeleton className="size-8 rounded-full sm:size-9" />
            <div className="hidden space-y-1 md:block">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        ) : null}
      </header>
      <main className="min-h-[calc(100svh-3.5rem)] flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full lg:max-w-[80%]">
          <Outlet />
        </div>
      </main>
    </SidebarInset>
  );
};

export default DashboardLayout;