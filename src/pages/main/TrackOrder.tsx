import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import {
  useGetOrderTrackingQuery,
  useGetParcelsQuery,
  useTrackGuestOrderMutation,
} from "@/redux/api/parcel.api";
import { useAppSelector } from "@/redux/hooks";
import type { Parcel } from "@/types/parcel.types";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router";

const trackingPath = "/track-order";
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function getPage(value: string | null) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function ParcelCard({ parcel, detailsTo }: { parcel: Parcel; detailsTo?: string }) {
  const fields = [
    { label: "Tracking code", value: parcel.tracking_code },
    { label: "Consignment ID", value: parcel.consignment_id },
    ...[
      { label: "Booked", date: parcel.booked_at },
      { label: "Delivered", date: parcel.delivered_at },
      { label: "Last updated", date: parcel.updated_at },
    ].map(({ label, date }) => ({
      label,
      value: date && Number.isFinite(Date.parse(date)) ? dateFormat.format(new Date(date)) : null,
    })),
  ];

  return (
    <article className="rounded-xl border border-border bg-card p-4 text-card-foreground sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="wrap-break-word font-semibold">Order {parcel.order_number}</h3>
          <p className="text-sm text-muted-foreground">{parcel.courier}</p>
        </div>
        <Badge variant="secondary">{parcel.status_label || parcel.status}</Badge>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
        {fields.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="wrap-break-word font-medium">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
      {detailsTo && (
        <Link
          className={buttonVariants({ variant: "outline", className: "mt-4" })}
          to={detailsTo}
          aria-label={`View tracking details for order ${parcel.order_number}`}
        >
          View details
        </Link>
      )}
    </article>
  );
}

function TrackingResult({
  orderNumber,
  status,
  parcels,
}: {
  orderNumber: string;
  status?: string;
  parcels: Parcel[];
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="wrap-break-word text-lg font-semibold">Order {orderNumber}</h2>
        {status && (
          <p className="text-sm text-muted-foreground">
            Order status <span className="font-medium capitalize text-foreground">{status.replace(/_/g, " ")}</span>
          </p>
        )}
      </div>
      {parcels.length === 0 && <p className="text-muted-foreground">No parcels are available for this order yet.</p>}
      {parcels.map((parcel) => <ParcelCard key={parcel.id} parcel={parcel} />)}
    </section>
  );
}

function GuestTracking() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [trackOrder, { data, error, isLoading, reset }] = useTrackGuestOrderMutation();
  const result = data?.success ? data.data : undefined;
  const order = result && ("order" in result ? result.order : result);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!orderNumber.trim() || !phone.trim() || isLoading) return;
    void trackOrder({ order_number: orderNumber.trim(), phone: phone.trim() });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tracking-order-number">Order number</Label>
            <Input
              id="tracking-order-number"
              value={orderNumber}
              onChange={(event) => { setOrderNumber(event.target.value); reset(); }}
              autoCapitalize="characters"
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tracking-phone">Phone number used at checkout</Label>
            <Input
              id="tracking-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => { setPhone(event.target.value); reset(); }}
              required
              disabled={isLoading}
            />
          </div>
        </div>
        <Button type="submit" disabled={isLoading || !orderNumber.trim() || !phone.trim()}>
          {isLoading ? "Looking up order…" : "Track order"}
        </Button>
      </form>
      {(error || data?.success === false) && (
        <p role="alert" className="text-destructive">
          {getApiErrorMessage(error, data?.message || "Could not find your order.")}
        </p>
      )}
      <div aria-live="polite">
        {order && (
          <TrackingResult
            orderNumber={order.order_number}
            status={order.order_status ?? order.status}
            parcels={result?.parcels ?? order.parcels ?? []}
          />
        )}
      </div>
    </div>
  );
}

function ParcelList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = getPage(searchParams.get("page"));
  const { currentData, error, isFetching, refetch } = useGetParcelsQuery(page, {
    refetchOnMountOrArgChange: true,
  });
  const list = currentData?.success ? currentData.data : undefined;

  if (error || currentData?.success === false) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-destructive">
          {getApiErrorMessage(error, currentData?.message || "Could not load your parcels.")}
        </p>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>Try again</Button>
      </div>
    );
  }

  if (!list) return <p role="status">Loading parcels…</p>;

  const { parcels, pagination } = list;
  if (page > pagination.last_page && page > 1) {
    return <Navigate to={`${trackingPath}?page=${Math.max(1, pagination.last_page)}`} replace />;
  }

  return (
    <div className="space-y-4" aria-busy={isFetching}>
      {parcels.length === 0 && <p className="text-muted-foreground">You have no parcels to track yet.</p>}
      {parcels.map((parcel) => (
        <ParcelCard key={parcel.id} parcel={parcel} detailsTo={`${trackingPath}/${parcel.order_id}?page=${page}`} />
      ))}
      {pagination.last_page > 1 && (
        <nav aria-label="Parcel pages" className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            disabled={pagination.current_page <= 1}
            onClick={() => setSearchParams({ page: String(pagination.current_page - 1) })}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.current_page} of {pagination.last_page}
          </span>
          <Button
            variant="outline"
            disabled={!pagination.has_more_pages}
            onClick={() => setSearchParams({ page: String(pagination.current_page + 1) })}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}

function OrderTrackingDetails({ orderId }: { orderId: string }) {
  const { search } = useLocation();
  const { currentData, error, isFetching, refetch } = useGetOrderTrackingQuery(orderId, {
    refetchOnMountOrArgChange: true,
  });
  const order = currentData?.success ? currentData.data : undefined;

  return (
    <div className="space-y-4" aria-busy={isFetching}>
      <Link className={buttonVariants({ variant: "outline" })} to={trackingPath + search}>
        Back to parcels
      </Link>
      {error || currentData?.success === false ? (
        <div className="space-y-3">
          <p role="alert" className="text-destructive">
            {getApiErrorMessage(error, currentData?.message || "Could not load tracking details.")}
          </p>
          <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>Try again</Button>
        </div>
      ) : order ? (
        <TrackingResult orderNumber={order.order_number} status={order.order_status} parcels={order.parcels} />
      ) : (
        <p role="status">Loading tracking details…</p>
      )}
    </div>
  );
}

export default function TrackOrder() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const { orderId } = useParams();

  if (orderId && !isAuthenticated) return <Navigate to={trackingPath} replace />;

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold sm:text-3xl">Track your order</h1>
      {!isAuthenticated ? <GuestTracking /> : orderId ? <OrderTrackingDetails orderId={orderId} /> : <ParcelList />}
    </div>
  );
}
