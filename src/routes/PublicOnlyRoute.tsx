import type { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router";

const PublicOnlyRoute = () => {
  const { isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );

  const location = useLocation();
  const locationState = location.state as
    | {
        from?: string;
        returnAction?: string;
        returnState?: { from?: string; returnAction?: string };
      }
    | null;
  const from = locationState?.returnState?.from ?? locationState?.from;
  const returnAction =
    locationState?.returnState?.returnAction ?? locationState?.returnAction;
  const redirectTo =
    typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
      ? from
      : "/dashboard";

  if (isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={returnAction === "write-review" ? { openReview: true } : null}
      />
    );
  }

  return <Outlet />;
};

export default PublicOnlyRoute;