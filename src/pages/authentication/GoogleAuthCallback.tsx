import { setAuthCookies } from "@/lib/authCookie";
import { showToast } from "@/lib/notifications";
import { useGetMyProfileQuery } from "@/redux/api";
import { setCredentials } from "@/redux/slices/auth.slice";
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router";

const GOOGLE_RETURN_PATH_KEY = "google_auth_return_path";

const getReturnPath = () => {
  const path = sessionStorage.getItem(GOOGLE_RETURN_PATH_KEY);
  return path?.startsWith("/") && !path.startsWith("//") ? path : "/dashboard";
};

const getOAuthToken = (location: ReturnType<typeof useLocation>) => {
  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  const token =
    query.get("access_token") ||
    query.get("token") ||
    query.get("auth_token") ||
    query.get("accessToken") ||
    hash.get("access_token") ||
    hash.get("token") ||
    hash.get("auth_token") ||
    hash.get("accessToken");
  const tokenType = query.get("token_type") || hash.get("token_type") || "Bearer";

  if (token) setAuthCookies(token, tokenType);
};

const GoogleAuthCallback = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const processed = useRef(false);
  const restoredToken = useRef(false);
  if (!restoredToken.current) {
    getOAuthToken(location);
    restoredToken.current = true;
  }
  const params = new URLSearchParams(location.search);
  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
  const callbackError =
    params.get("error") ||
    params.get("message") ||
    hashParams.get("error") ||
    hashParams.get("message");
  const returnPath = useRef(getReturnPath()).current;
  const { data, isLoading, isError } = useGetMyProfileQuery(undefined, {
    skip: Boolean(callbackError),
  });
  const user = data?.data.user;

  useEffect(() => {
    if (processed.current) return;
    if (callbackError) {
      processed.current = true;
      showToast.error(callbackError);
      return;
    }
    if (user) {
      processed.current = true;
      sessionStorage.removeItem(GOOGLE_RETURN_PATH_KEY);
      dispatch(setCredentials({ user }));
      showToast.success("Google authentication successful!");
      navigate(returnPath, { replace: true });
    }
  }, [callbackError, dispatch, navigate, returnPath, user]);

  if (callbackError || (isError && !isLoading)) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">Authentication failed</h1>
          <p className="text-sm text-muted-foreground">
            {callbackError || "The Google session could not be restored. Please try again."}
          </p>
          <Link className="inline-flex rounded-xl bg-button-primary px-5 py-3 text-sm font-semibold text-button-primary-foreground" to="/login">
            Back to login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-svh place-items-center bg-background text-sm text-muted-foreground">
      Completing Google authentication...
    </main>
  );
};

export default GoogleAuthCallback;
