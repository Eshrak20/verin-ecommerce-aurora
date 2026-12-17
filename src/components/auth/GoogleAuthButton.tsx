import { Button } from "@/components/ui/button";
import { showToast } from "@/lib/notifications";
import { Loader2 } from "lucide-react";
import { FaGoogle } from "react-icons/fa6";
import { useState } from "react";
import { useLocation } from "react-router";

const GOOGLE_RETURN_PATH_KEY = "google_auth_return_path";

export const getGoogleRedirectUrl = () => {
  const apiBaseUrl = import.meta.env.VITE_BACKEND_BASE_URL;
  if (!apiBaseUrl) return null;

  try {
    const redirectUrl = new URL("/auth/google/redirect", new URL(apiBaseUrl).origin);
    const frontendUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
    redirectUrl.searchParams.set("frontend_url", frontendUrl);
    return redirectUrl.toString();
  } catch {
    return null;
  }
};

const isSafePath = (path: string | undefined): path is string =>
  Boolean(path?.startsWith("/") && !path.startsWith("//"));

const GoogleAuthButton = () => {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const location = useLocation();

  const handleClick = () => {
    if (isRedirecting) return;
    const redirectUrl = getGoogleRedirectUrl();
    if (!redirectUrl) {
      showToast.error("Google authentication is not configured.");
      return;
    }

    setIsRedirecting(true);
    const state = location.state as { from?: string } | null;
    const returnPath = isSafePath(state?.from)
      ? state.from
      : "/dashboard";
    sessionStorage.setItem(GOOGLE_RETURN_PATH_KEY, returnPath);
    window.location.assign(redirectUrl);
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={isRedirecting}
      aria-busy={isRedirecting}
      className="h-12 w-full rounded-xl border-border bg-background text-sm font-semibold text-foreground hover:bg-muted"
    >
      {isRedirecting ? <Loader2 className="size-4 animate-spin" /> : <FaGoogle className="size-4 text-[#4285F4]" />}
      {isRedirecting ? "Connecting..." : "Continue with Google"}
    </Button>
  );
};

export default GoogleAuthButton;
