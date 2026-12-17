import { ChangePasswordDialog } from "@/components/modals/ChangePasswordModal";
import { SetPasswordDialog } from "@/components/modals/SetPasswordDialog";
import { EditProfileDialog } from "@/components/modals/EditProfileModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useGetMyProfileQuery } from "@/redux/api";
import { useAppSelector } from "@/redux/hooks";
import { Calendar, Edit, Mail, MapPin, Phone, RefreshCw, ShieldCheck, ShieldX, User } from "lucide-react";
import { useState } from "react";

// Universal helper to format any date string to DD/MM/YYYY
const formatDateToDDMMYYYY = (value: string | null) => {
  if (!value) return null;

  // Extract just the date part (YYYY-MM-DD) if it's a full ISO string
  const datePart = value.split("T")[0];
  const parts = datePart.split("-");

  // If it's in YYYY-MM-DD format, rearrange to DD/MM/YYYY
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }

  return value; // Fallback
};

const getInitials = (name?: string | null) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const MyProfile = () => {
  const { data, error, isError, isLoading, refetch } = useGetMyProfileQuery();
  const authenticatedUser = useAppSelector((state) => state.auth.user);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const user = data?.data.user ?? authenticatedUser;
  const profile = user?.profile;

  if (!user && isLoading) {
    return <ProfileLoadingSkeleton />;
  }

  if ((isError && !data && !authenticatedUser) || !user || !profile) {
    return (
      <section
        role="alert"
        className="mx-auto w-full rounded-xl border bg-card p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-lg font-semibold text-foreground">
          Could not load your profile
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {isError
            ? getApiErrorMessage(error, "Please try loading your profile again.")
            : "The profile response did not include the expected user details."}
        </p>
        <Button type="button" className="mt-5" onClick={() => void refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            My Profile
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your account information and preferences.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setIsEditModalOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
          {user.has_password === false ? <SetPasswordDialog /> : <ChangePasswordDialog />}
        </div>
      </div>

      {/* Profile header card */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={user.name}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              getInitials(user.name)
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-xl font-semibold text-foreground">
              {user.name || "Unnamed user"}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {user.email}
              </span>
              {profile.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {profile.phone}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${user.is_active
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-destructive/10 text-destructive"
                  }`}
              >
                {user.is_active ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : (
                  <ShieldX className="h-3 w-3" />
                )}
                {user.is_active ? "Active" : "Inactive"}
              </span>

              {user.email_verified_at && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  <ShieldCheck className="h-3 w-3" />
                  Email verified
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account */}
        <InfoCard title="Account Information" icon={<User className="h-4 w-4" />}>
          <InfoRow label="User ID" value={user.id} mono />
          <InfoRow label="Full name" value={user.name} />
          <InfoRow label="Email" value={user.email} />
          <InfoRow
            label="Email verified"
            value={formatDateToDDMMYYYY(user.email_verified_at)}
          />
          <InfoRow
            label="Status"
            value={user.is_active ? "Active" : "Inactive"}
          />
        </InfoCard>

        {/* Personal details */}
        <InfoCard
          title="Personal Details"
          icon={<Calendar className="h-4 w-4" />}
        >
          <InfoRow label="Phone" value={profile.phone} />
          <InfoRow label="Date of birth" value={formatDateToDDMMYYYY(profile.date_of_birth)} />
          <InfoRow label="Gender" value={profile.gender} />
        </InfoCard>

        {/* Address */}
        <InfoCard
          title="Address"
          icon={<MapPin className="h-4 w-4" />}
          className="lg:col-span-2"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow label="Address line 1" value={profile.address_line_1} />
            <InfoRow label="Address line 2" value={profile.address_line_2} />
            <InfoRow label="City" value={profile.city} />
            <InfoRow label="State" value={profile.state} />
            <InfoRow label="Postal code" value={profile.postal_code} />
            <InfoRow label="Country" value={profile.country} />
          </div>
        </InfoCard>

        {/* Metadata */}
        {profile.metadata && (
          <InfoCard
            title="Metadata"
            icon={<User className="h-4 w-4" />}
            className="lg:col-span-2"
          >
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-muted p-3 text-xs">
              {JSON.stringify(profile.metadata, null, 2)}
            </pre>
          </InfoCard>
        )}

        {/* Timeline */}
        <InfoCard
          title="Profile Timeline"
          icon={<Calendar className="h-4 w-4" />}
          className="lg:col-span-2"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow
              label="Profile created"
              value={formatDateToDDMMYYYY(profile.created_at)}
            />
            <InfoRow
              label="Last updated"
              value={formatDateToDDMMYYYY(profile.updated_at)}
            />
          </div>
        </InfoCard>
      </div>
      <EditProfileDialog
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={{
          name: user.name || "",
          phone: profile.phone || "",
          avatar: profile.avatar,
          gender: profile.gender || "",
          date_of_birth: profile.date_of_birth ? profile.date_of_birth.split("T")[0] : "",
          address_line_1: profile.address_line_1 || "",
          address_line_2: profile.address_line_2 || "",
          city: profile.city || "",
          state: profile.state || "",
          postal_code: profile.postal_code || "",
          country: profile.country || "",
        }}
      />
    </section>
  );
};

/* ---------- Small reusable subcomponents ---------- */

const ProfileLoadingSkeleton = () => (
  <section
    role="status"
    aria-live="polite"
    aria-label="Loading your profile"
    className="mx-auto w-full space-y-6"
  >
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-40" />
      </div>
    </div>

    <div className="rounded-xl border bg-card shadow-sm">
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
        <Skeleton className="size-20 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-6 w-48 max-w-full" />
          <Skeleton className="h-4 w-72 max-w-full" />
          <Skeleton className="h-5 w-32" />
        </div>
      </div>
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <ProfileInfoCardSkeleton rows={5} />
      <ProfileInfoCardSkeleton rows={3} />
      <ProfileInfoCardSkeleton rows={6} columns className="lg:col-span-2" />
      <ProfileInfoCardSkeleton rows={2} columns className="lg:col-span-2" />
    </div>
  </section>
);

const ProfileInfoCardSkeleton = ({
  rows,
  columns = false,
  className = "",
}: {
  rows: number;
  columns?: boolean;
  className?: string;
}) => (
  <div className={`rounded-xl border bg-card shadow-sm ${className}`}>
    <div className="flex items-center gap-2 border-b px-6 py-4">
      <Skeleton className="size-4" />
      <Skeleton className="h-4 w-36" />
    </div>
    <div className={`grid gap-4 p-6 ${columns ? "sm:grid-cols-2" : ""}`}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  </div>
);

const InfoCard = ({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`rounded-xl border bg-card shadow-sm ${className}`}>
    <div className="flex items-center gap-2 border-b px-6 py-4">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
    </div>
    <div className="space-y-4 p-6">{children}</div>
  </div>
);

const InfoRow = ({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: number | string | null;
  mono?: boolean;
}) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </dt>
    <dd
      className={`wrap-break-word text-sm text-foreground ${mono ? "font-mono text-xs" : "font-medium"
        }`}
    >
      {value || <span className="text-muted-foreground">Not provided</span>}
    </dd>
  </div>
);

export default MyProfile;
