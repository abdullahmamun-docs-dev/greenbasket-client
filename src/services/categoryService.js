import axios from "axios";

const API_URL =
  "http://localhost:5000/api";

export const getCategories =
  async (token) => {
    const response =
      await axios.get(
        `${API_URL}/categories`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const createCategory =
  async (categoryData, token) => {
    const response =
      await axios.post(
        `${API_URL}/categories`,
        categoryData,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
            "Content-Type":
              "application/json",
          },
        }
      );

    return response.data;
  };

export const updateCategory =
  async (
    categoryId,
    categoryData,
    token
  ) => {
    const response =
      await axios.patch(
        `${API_URL}/categories/${categoryId}`,
        categoryData,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
            "Content-Type":
              "application/json",
          },
        }
      );

    return response.data;
  };

export const updateCategoryStatus =
  async (
    categoryId,
    status,
    token
  ) => {
    const response =
      await axios.patch(
        `${API_URL}/categories/${categoryId}/status`,
        { status },
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
            "Content-Type":
              "application/json",
          },
        }
      );

    return response.data;
  };

export const deleteCategory =
  async (
    categoryId,
    token
  ) => {
    const response =
      await axios.delete(
        `${API_URL}/categories/${categoryId}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };