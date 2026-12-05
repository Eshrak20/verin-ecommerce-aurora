import { useGetMyProfileQuery } from "@/redux/api";
import type { RootState } from "@/redux/store";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";

const isUnauthorizedError = (
  error: unknown,
): error is FetchBaseQueryError =>
  typeof error === "object" &&
  error !== null &&
  "status" in error &&
  error.status === 401;

const ProtectedRoute = () => {
  const location = useLocation();

  const { token, isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );

  const {
    data: profileData,
    isError,
    error,
  } = useGetMyProfileQuery(undefined, {
    skip: !token || !isAuthenticated,
  });

  const currentPath = `${location.pathname}${location.search}`;

  if (!token || !isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: currentPath }}
      />
    );
  }

  if (isError && !profileData && isUnauthorizedError(error)) {
    console.error("Profile/session validation failed:", error);

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: currentPath }}
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;