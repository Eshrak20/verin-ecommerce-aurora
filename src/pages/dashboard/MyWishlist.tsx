import CommonPagination from "@/components/common/CommonPagination";
import WishlistItem from "@/components/dashboard/WishlistItem";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import {
  useGetProductWishlistQuery,
  useRemoveProductWishlistMutation,
} from "@/redux/api";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setPage } from "@/redux/slices/pagination.slice";
import type { WishlistProduct } from "@/types";
import { BookmarkX } from "lucide-react";
import React from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";

export const MyWishlist: React.FC = () => {
  const dispatch = useAppDispatch();

  const page = useAppSelector(
    (state) => state.pagination.pages.wishlist ?? 1,
  );

  const { data, isLoading, isError } = useGetProductWishlistQuery({ page });
  const [removeFromWishlist, { isLoading: isRemoving }] =
    useRemoveProductWishlistMutation();

  const products = data?.data?.products ?? [];
  const pagination = data?.data?.pagination;

  const handleRemove = (product: WishlistProduct) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to remove "${product.name}" from your wishlist?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, remove it!",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        popup: "rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl",
        title: "text-xl font-bold text-foreground",
        htmlContainer: "text-sm text-muted-foreground mt-2",
        icon: "swal2-icon-primary",
        actions: "flex items-center justify-center gap-3 mt-6 w-full",
        confirmButton:
          "rounded-lg bg-destructive px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive/30",
        cancelButton:
          "rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/30",
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await removeFromWishlist(product.slug).unwrap();
          toast.success(response.message || "Removed from wishlist");
        } catch (error) {
          console.error("Failed to remove product from wishlist", error);
          toast.error(getApiErrorMessage(error));
        }
      }
    });
  };

  const handleBuyNow = (product: WishlistProduct) => {
    console.log("Buy Now triggered for:", product.name);
  };

  const handlePageChange = (newPage: number) => {
    dispatch(setPage({ key: "wishlist", page: newPage }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="h-11 max-w-40 animate-pulse rounded-xl border border-border/40 bg-muted/40" />
      ) : (
        <h1
          data-reveal
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          My Wishlist ({data?.data.total_wishlist ?? 0})
        </h1>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-xl border border-border/40 bg-muted/40"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-8 text-center text-sm text-destructive">
          Unable to load wishlist items. Please try again.
        </div>
      ) : products.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-8 text-center">
          <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-muted">
            <BookmarkX className="size-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            Your wishlist is empty
          </h3>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Explore items and save your favorite products to buy them later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {products.map((product: WishlistProduct, index) => (
            <div
              key={product.id}
              data-reveal="adaptive"
              data-reveal-delay={String(index * 50)}
              className="min-w-0"
            >
              <WishlistItem
                product={product}
                onRemove={() => handleRemove(product)}
                onBuyNow={handleBuyNow}
                isRemoving={isRemoving}
              />
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.last_page > 1 && (
        <CommonPagination
          pagination={{
            current_page: pagination.current_page,
            last_page: pagination.last_page,
          }}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default MyWishlist;