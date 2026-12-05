import CreateReviewModal from "@/components/modals/CreateReviewModal";
import ReviewLoginPromptModal from "@/components/modals/ReviewLoginPromptModal";
import BrandLoadingScreen from "@/components/shared/BrandLoadingScreen";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { formatUrlSlug } from "@/lib/utils";
import {
  useCreateProductReviewMutation,
  useGetHomeMaterialQuery,
  useGetProductDetailsQuery,
  useGetProductReviewsQuery,
} from "@/redux/api";
import type { RootState } from "@/redux/store";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import FeaturedProductsSidebar from "./FeaturedProductsSidebar";
import ProductPurchasePanel from "./product-purchase-panel/ProductPurchasePanel";
import ProductDescription from "./ProductDescription";
import ProductGallery from "./ProductGallery";
import ProductReviews from "./ProductReviews";

const ProductDetails = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReviewLoginPromptOpen, setIsReviewLoginPromptOpen] = useState(false);

  const {
    data: productData,
    isLoading,
    isError,
  } = useGetProductDetailsQuery(slug ?? "", {
    skip: !slug,
  });

  const {
    data: reviewData,
    isLoading: reviewLoading,
    isError: reviewError,
  } = useGetProductReviewsQuery(
    { slug: slug ?? "", page: 1 },
    {
      skip: !slug,
    },
  );

  const { data: homeSectionData } = useGetHomeMaterialQuery();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const locationState = location.state as { openReview?: boolean } | null;
  const shouldOpenReview = isAuthenticated && locationState?.openReview === true;
  const isReviewDialogOpen = isReviewModalOpen || shouldOpenReview;

  const product = productData?.data;

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );

  const [createReview, { isLoading: isSubmittingReview }] =
    useCreateProductReviewMutation();

  const handleReviewSubmit = async (formData: FormData) => {
    if (!slug) {
      toast.error("Product not found. Please try again.");
      return;
    }

    try {
      const response = await createReview({ slug, formData }).unwrap();

      toast.success(response.message);

      closeReviewModal();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const closeReviewModal = () => {
    setIsReviewModalOpen(false);

    if (locationState?.openReview) {
      navigate(`${location.pathname}${location.search}${location.hash}`, {
        replace: true,
        state: null,
      });
    }
  };

  if (isLoading) {
    return <BrandLoadingScreen />;
  }

  if (isError || !product) {
    return (
      <div className="px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Unable to load this product. Please try again.
        </p>
      </div>
    );
  }

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const handleVariantChange = (variantId: number) => {
    setSelectedVariantId(variantId);
  };

  const galleryImages = selectedVariant?.images.length
    ? selectedVariant.images
    : product.variants.flatMap((variant) => variant.images);

  const handleWriteReview = () => {
    if (isAuthenticated) {
      setIsReviewModalOpen(true);
      return;
    }

    setIsReviewLoginPromptOpen(true);
  };

  const brandBreadcrumbPath = [
    product.category_name,
    product.subcategory_name,
    product.brand_name,
  ]
    .filter(Boolean)
    .map(formatUrlSlug)
    .join("/");

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-2 py-5">
        <nav
          data-reveal="left"
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm"
        >
          <Link to="/" className="hover:text-primary">
            Home
          </Link>

          <span>/</span>

          <Link
            to={`/${formatUrlSlug(product.category_name)}`}
            className="hover:text-primary"
          >
            {product.category_name}
          </Link>

          {product.subcategory_name && (
            <>
              <span>/</span>
              <Link
                to={`/${formatUrlSlug(product.category_name)}/${formatUrlSlug(product.subcategory_name)}`}
                className="hover:text-primary"
              >
                {product.subcategory_name}
              </Link>
            </>
          )}

          {product.brand_name && (
            <>
              <span>/</span>
              <Link
                to={`/${brandBreadcrumbPath}`}
                className="hover:text-primary"
              >
                {product.brand_name}
              </Link>
            </>
          )}

          <span>/</span>

          <span className="line-clamp-1 text-foreground">{product.name}</span>
        </nav>

        <section className="grid gap-8 rounded-2xl border border-white/50 bg-card/55 p-3 shadow-sm backdrop-blur-xl sm:p-5 lg:grid-cols-2 lg:gap-10 lg:p-6">
          <div
            data-reveal="left"
            className="h-fit lg:sticky lg:top-20 lg:self-start"
          >
            <ProductGallery
              key={selectedVariant?.id}
              productName={product.name}
              images={galleryImages}
            />
          </div>

          <div data-reveal="right">
            <ProductPurchasePanel
              product={product}
              selectedVariant={selectedVariant}
              onVariantChange={handleVariantChange}
            />
          </div>
        </section>

        {/* Description & Featured Products Layout */}
        <section
          data-reveal
          className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-3"
        >
          {/* Product Description takes 2 portions */}
          <div className="lg:col-span-2">
            <ProductDescription description={product.description} />
          </div>

          {/* Featured Products Sidebar takes remaining 1 portion and stays sticky */}
          <aside className="self-start lg:sticky lg:top-40 lg:col-span-1">
            <FeaturedProductsSidebar
              products={homeSectionData?.data?.featured_products}
              title="Featured Products"
            />
          </aside>
        </section>

        <ProductReviews
          data={reviewData?.data}
          isLoading={reviewLoading}
          isError={reviewError}
          onWriteReview={handleWriteReview}
        />

        <ReviewLoginPromptModal
          title="write a review"
          isOpen={isReviewLoginPromptOpen}
          onOpenChange={setIsReviewLoginPromptOpen}
          returnTo={`${location.pathname}${location.search}${location.hash}`}
        />

        <CreateReviewModal
          isOpen={isReviewDialogOpen}
          onClose={closeReviewModal}
          productName={product.name}
          productImage={galleryImages[0]}
          onSubmitReview={handleReviewSubmit}
          isLoading={isSubmittingReview}
        />
      </div>
    </main>
  );
};

export default ProductDetails;