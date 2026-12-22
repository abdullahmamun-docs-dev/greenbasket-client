import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// Get all reviews for a product
export const getProductReviews = async (productId) => {
  const response = await axios.get(
    `${API_URL}/reviews/product/${productId}`
  );

  return response.data;
};

// Check whether current user can review the product
export const checkReviewEligibility = async (
  productId,
  token
) => {
  const response = await axios.get(
    `${API_URL}/reviews/product/${productId}/eligibility`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Submit a product review
export const createReview = async (
  reviewData,
  token
) => {
  const response = await axios.post(
    `${API_URL}/reviews`,
    reviewData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};