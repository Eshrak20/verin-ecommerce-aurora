import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { useGetMyProfileQuery } from "@/redux/api";
import { initializeAuth, setCredentials } from "@/redux/slices/auth.slice";
import { useEffect, type ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

const AuthBootstrap = ({ children }: { children: ReactNode }) => {
  const dispatch = useDispatch();
  const isInitialized = useSelector((state: RootState) => state.auth.isInitialized);
  const isGoogleCallback = window.location.pathname === "/auth/google/callback";
  const { data, isLoading, isError } = useGetMyProfileQuery(undefined, {
    skip: isGoogleCallback,
  });

  useEffect(() => {
    if (isGoogleCallback) {
      dispatch(initializeAuth());
      return;
    }

    if (data?.data.user) {
      dispatch(setCredentials({ user: data.data.user }));
    } else if (!isLoading && (isError || !data)) {
      dispatch(initializeAuth());
    }
  }, [data, dispatch, isError, isGoogleCallback, isLoading]);

  if (!isInitialized) return <BrandLoadingScreen variant="overlay" />;

  return <>{children}</>;
};

export default AuthBootstrap;
