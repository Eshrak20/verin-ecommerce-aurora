import { guestWishlistItemFromProduct } from "@/lib/guestWishlist";
import {
  useAddProductWishlistMutation,
  useGetProductWishlistQuery,
  useGetWishlistCountQuery,
  useRemoveProductWishlistMutation,
} from "@/redux/api";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addGuestItem, removeGuestItem } from "@/redux/slices/wishlist.slice";
import type { ProductDetails, WishlistProduct } from "@/types";

interface UseWishlistOptions {
  page?: number;
  loadProducts?: boolean;
}

export const useWishlist = ({
  page = 1,
  loadProducts = false,
}: UseWishlistOptions = {}) => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const guestItems = useAppSelector((state) => state.wishlist.guestItems);
  const isSyncing = useAppSelector((state) => state.wishlist.isSyncing);

  const wishlistQuery = useGetProductWishlistQuery(
    { page },
    { skip: !isAuthenticated || !loadProducts },
  );
  const countQuery = useGetWishlistCountQuery(undefined, {
    skip: !isAuthenticated,
  });
  const [addAuthenticated, addState] = useAddProductWishlistMutation();
  const [removeAuthenticated, removeState] = useRemoveProductWishlistMutation();

  const wishlist: WishlistProduct[] = isAuthenticated
    ? wishlistQuery.data?.data.products ?? []
    : guestItems;
  const wishlistCount = isAuthenticated
    ? countQuery.data?.data.total_wishlist ?? wishlist.length
    : guestItems.length;

  const addToWishlist = async (product: ProductDetails) => {
    if (isAuthenticated) return addAuthenticated(product.slug).unwrap();
    dispatch(addGuestItem(guestWishlistItemFromProduct(product)));
    return undefined;
  };

  const removeFromWishlist = async (product: Pick<WishlistProduct, "id" | "slug">) => {
    if (isAuthenticated) return removeAuthenticated(product.slug).unwrap();
    dispatch(removeGuestItem(product.id));
    return undefined;
  };

  const isWishlisted = (productId: number) =>
    wishlist.some((item) => item.id === productId);

  return {
    wishlist,
    wishlistCount,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist: (product: ProductDetails) =>
      isWishlisted(product.id)
        ? removeFromWishlist({ id: product.id, slug: product.slug })
        : addToWishlist(product),
    isWishlisted,
    isLoading:
      wishlistQuery.isLoading || countQuery.isLoading || addState.isLoading || removeState.isLoading,
    isSyncing: isAuthenticated && isSyncing,
    isError: wishlistQuery.isError,
    pagination: wishlistQuery.data?.data.pagination,
  };
};
