import { useEffect, useState } from "react";
import { useGetCartQuery } from "@/redux/api/cart.api";
import { productApi } from "@/redux/api/product.api";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { readGuestCart, subscribeGuestCart, type GuestCartItem } from "@/lib/guestCart";
import type { ProductDetails } from "@/types";

export function useGuestCart() {
  const [items, setItems] = useState(readGuestCart);
  useEffect(() => subscribeGuestCart(() => setItems(readGuestCart())), []);
  return items;
}

export function useCart() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const guestItems = useGuestCart();
  const query = useGetCartQuery(undefined, { skip: !isAuthenticated });
  const cartData = isAuthenticated ? query.currentData?.data : undefined;
  return {
    isAuthenticated, guestItems, cartData, query,
    count: isAuthenticated ? cartData?.total_quantity ?? 0 :
      guestItems.reduce((total, item) => total + item.quantity, 0),
  };
}

export function useCartProducts(items: GuestCartItem[]) {
  const dispatch = useAppDispatch();
  const slugKey = JSON.stringify([...new Set(items.map((item) => item.slug))].sort());
  const [result, setResult] = useState<{
    key: string;
    products: Map<string, ProductDetails>;
  }>();
  useEffect(() => {
    let active = true;
    const slugs: string[] = JSON.parse(slugKey);
    const requests = slugs.map((slug) => dispatch(productApi.endpoints.getProductDetails.initiate(slug, {
      subscribe: false, forceRefetch: true,
    })));
    void Promise.allSettled(requests.map((request) => request.unwrap())).then((responses) => {
      if (!active) return;
      const products = new Map<string, ProductDetails>();
      responses.forEach((response, index) => {
        if (response.status === "fulfilled") products.set(slugs[index], response.value.data);
      });
      setResult({ key: slugKey, products });
    });
    return () => { active = false; };
  }, [dispatch, slugKey]);
  return { products: result?.key === slugKey ? result.products : undefined, isLoading: items.length > 0 && result?.key !== slugKey };
}
