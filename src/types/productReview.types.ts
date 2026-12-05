// Product reviews types

export interface ProductReviewProduct {
  name: string;
  slug: string;
}

export interface ProductReview {
  id: number;
  user_name: string;
  user_profile_photo: string;
  rating: number;
  review: string;
  files: string[];
  created_at: string;
}

export interface ProductReviewPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ProductReviewsData {
  product: ProductReviewProduct;
  reviews: ProductReview[];
  pagination: ProductReviewPagination;
}

export interface ProductReviewsApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: ProductReviewsData;
}

export interface CreatedReviewProduct {
  name: string;
  slug: string;
}

export interface CreatedReviewDetails {
  id: number;
  user_name: string;
  rating: number;
  review: string;
  files: string[];
  created_at: string;
}

export interface CreateReviewResponseData {
  product: CreatedReviewProduct;
  review: CreatedReviewDetails;
  status: string;
}

export interface CreateReviewApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: CreateReviewResponseData;
}