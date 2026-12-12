import LoginPromptModal from "@/components/modals/LoginPromptModal";
import { useWishlist } from "@/hooks/useWishlist";
import { removeAuthCookies } from "@/lib/authCookie";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { baseApi, useGetMyProfileQuery, useLogoutMutation } from "@/redux/api";
import { useCart } from "@/hooks/useCart";
import { logout, setCredentials } from "@/redux/slices/auth.slice";
import type { RootState } from "@/redux/store";
import { Heart, LogOut, Menu, PackageCheck, Settings, ShoppingBag, Truck, User, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import Logo from "../../Logo";
import NavSearchbar from "./NavSearchbar";

interface NavbarMainProps {
  toggleMobileMenu: () => void;
  isMobileMenuOpen: boolean;
  hasScrolled: boolean;
  isVisible: boolean;
}

const NavbarMain = ({
  toggleMobileMenu,
  isMobileMenuOpen,
  hasScrolled,
  isVisible,
}: NavbarMainProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );
  const authToken = useSelector((state: RootState) => state.auth.token);
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false);

  const { count: cartItemCount } = useCart();

  const { wishlistCount } = useWishlist();

  // ইউজারের প্রোফাইল ডাটা (নাম ও ইমেল) ফেচ করার জন্য
  const { data: profileResponse } = useGetMyProfileQuery(undefined, {
    skip: !isAuthenticated,
  });
  const userData = profileResponse?.data?.user;

  useEffect(() => {
    if (authToken && userData && !authUser) {
      dispatch(
        setCredentials({
          user: userData,
          token: authToken,
          tokenType: "Bearer",
        }),
      );
    }
  }, [authToken, authUser, dispatch, userData]);

  const [logoutMutation, { isLoading: isLoggingOut }] =
    useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Logout API request failed."),
      );
    } finally {
      removeAuthCookies();
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      navigate("/login", { replace: true });
    }
  };

  useEffect(() => {
    if (!isProfileMenuOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !profileMenuRef.current?.contains(event.target)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileMenuOpen(false);
        profileButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isProfileMenuOpen]);

  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    console.log("Searching for:", searchTerm);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  return (
    <>
      <div aria-hidden="true" className="h-30.5 md:h-16 lg:h-18.75" />
      <div
        aria-hidden={hasScrolled && !isVisible}
        inert={hasScrolled && !isVisible}
        className={`fixed inset-x-0 top-0 z-40 translate-y-0 border-b border-border bg-secondary opacity-100 shadow-[0_2px_4px_rgba(43,36,32,0.1)] lg:shadow-none will-change-transform transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible
            ? "lg:translate-y-0 lg:opacity-100"
            : "lg:-translate-y-full lg:opacity-0"
        }`}>
        <div className="relative mx-auto w-full max-w-[85%]">
          {/* Main Navbar */}
          <div className="flex h-15 items-center justify-between gap-3 md:h-16 md:gap-3 lg:h-18.75 lg:gap-8">
            {/* Mobile Menu & Brand Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleMobileMenu}
                type="button"
                className={`relative grid size-9 place-items-center rounded-full border text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-button-primary hover:bg-button-primary lg:hidden ${
                  isMobileMenuOpen
                    ? "border-button-primary bg-button-primary"
                    : "border-primary bg-primary"
                }`}
                aria-expanded={isMobileMenuOpen}
                aria-label={
                  isMobileMenuOpen ? "Close navigation" : "Open navigation"
                }>
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <Logo />
            </div>

            {/* Desktop Search Bar */}
            <NavSearchbar
              searchTerm={searchTerm}
              handleSearch={handleSearch}
              handleInputChange={handleInputChange}
              clearSearch={clearSearch}
            />

            {/* Action Buttons */}
            <div className="flex shrink-0 items-center gap-2.25 sm:gap-2 md:gap-2.5 lg:gap-4">
              <Link
                to="/track-order"
                aria-label="Track your order"
                title="Track your order"
                className="hidden size-9 items-center justify-center gap-1.5 rounded-full border border-button-primary bg-button-primary text-button-primary-foreground shadow-sm transition-colors hover:border-primary hover:bg-primary md:flex lg:w-auto lg:px-2.5">
                <Truck aria-hidden="true" className="size-4" strokeWidth={1.8} />
                <span className="hidden whitespace-nowrap text-xs font-medium lg:inline">Track your order</span>
              </Link>
              <Link
                    to="/dashboard/my-wishlist"
                    className="group relative flex size-8.25 items-center justify-center rounded-full border border-button-primary bg-button-primary text-button-primary-foreground shadow-sm shadow-button-primary/10 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:shadow-md sm:size-8.5 md:size-9"
                    aria-label="Wishlist">
                    <Heart
                      className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 sm:size-3.75 md:size-4"
                      strokeWidth={1.8}
                    />
                    {wishlistCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex size-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground shadow-sm sm:size-4 sm:text-[10px]">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    to={isAuthenticated ? "/dashboard/my-cart" : "/cart"}
                    className="group relative flex size-8.25 items-center justify-center rounded-full border border-button-primary bg-button-primary text-button-primary-foreground shadow-sm shadow-button-primary/10 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:shadow-md sm:size-8.5 md:size-9"
                    aria-label="Cart">
                    <ShoppingBag
                      className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 sm:size-3.75 md:size-4"
                      strokeWidth={1.8}
                    />
                    {cartItemCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex size-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground shadow-sm sm:size-4 sm:text-[10px]">
                        {cartItemCount}
                      </span>
                    )}
                  </Link>

              <div className="relative" ref={profileMenuRef}>
                {isAuthenticated ? (
                  <button
                    ref={profileButtonRef}
                    type="button"
                    onClick={() => setIsProfileMenuOpen((open) => !open)}
                    aria-label="Profile"
                    aria-expanded={isProfileMenuOpen}
                    aria-controls="profile-menu"
                    className="group flex size-8.25 items-center justify-center rounded-full border border-button-primary bg-button-primary text-button-primary-foreground shadow-sm shadow-button-primary/10 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:shadow-md sm:size-8.5 sm:w-auto sm:gap-1 sm:pl-1.5 sm:pr-2.5 md:h-9 md:gap-1.5">
                    <User
                      className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 sm:size-3.75 md:size-4"
                      strokeWidth={1.8}
                    />
                    <span className="hidden text-xs font-medium leading-tight sm:inline">
                      Profile
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsLoginPromptOpen(true)}
                    aria-label="Profile"
                    aria-haspopup="dialog"
                    className="group flex size-8.25 items-center justify-center rounded-full border border-button-primary bg-button-primary text-button-primary-foreground shadow-sm shadow-button-primary/10 transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:shadow-md sm:size-8.5 sm:w-auto sm:gap-1 sm:pl-1.5 sm:pr-2.5 md:h-9 md:gap-1.5">
                    <User
                      className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 sm:size-3.75 md:size-4"
                      strokeWidth={1.8}
                    />
                    <span className="hidden text-xs font-medium leading-tight sm:inline">
                      Profile
                    </span>
                  </button>
                )}

                {isAuthenticated && (
                  <nav
                    id="profile-menu"
                    aria-label="Profile menu"
                    hidden={!isProfileMenuOpen}
                    className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-card p-1.5 text-card-foreground shadow-xl">
                    
                    {/* Signed in as Header Section */}
                    <div className="border-b border-border px-3 py-2.5">
                      <p className="text-xs text-muted-foreground">Signed in as</p>
                      <p className="truncate text-sm font-bold text-foreground">
                        {userData?.name || "User"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {userData?.email}
                      </p>
                    </div>

                    {/* Navigation Links */}
                    <div className="py-1">
                      <Link
                        to="/dashboard/my-profile"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none">
                        <Settings className="size-4 text-muted-foreground" />
                        <span>My Profile</span>
                      </Link>
                      
                      <Link
                        to="/dashboard"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none">
                        <PackageCheck className="size-4 text-muted-foreground" />
                        <span>Dashboard</span>
                      </Link>
                    </div>

                    <div
                      aria-hidden="true"
                      className="my-1 border-t border-border"
                    />

                    {/* Logout Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        void handleLogout();
                      }}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 focus-visible:bg-destructive/10 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60">
                      <LogOut className="size-4" />
                      <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
                    </button>
                  </nav>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="flex items-start gap-2 md:hidden">
            <div className="min-w-0 flex-1">
              <NavSearchbar
                searchTerm={searchTerm}
                handleSearch={handleSearch}
                handleInputChange={handleInputChange}
                clearSearch={clearSearch}
                mobileOnly
              />
            </div>
            <Link
              to="/track-order"
              aria-label="Track your order"
              className="mt-0.5 flex h-10.5 shrink-0 items-center gap-1 rounded-full border border-button-primary bg-button-primary px-2.5 text-xs font-medium text-button-primary-foreground transition-colors hover:border-primary hover:bg-primary">
              <Truck aria-hidden="true" className="size-4" strokeWidth={1.8} />
              Track order
            </Link>
          </div>
        </div>
      </div>
      <LoginPromptModal
        isOpen={isLoginPromptOpen}
        onOpenChange={setIsLoginPromptOpen}
      />
    </>
  );
};

export default NavbarMain;
