import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const getProducts = async () => {
  const response = await axios.get(
    `${API_URL}/products`
  );

  return response.data;
};

export const getProductById = async (id) => {
  const response = await axios.get(
    `${API_URL}/products/${id}`
  );

  return response.data;
};

export const createProduct = async (
  productData,
  token
) => {
  const response = await axios.post(
    `${API_URL}/products`,
    productData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const updateProduct = async (
  id,
  productData,
  token
) => {
  const response = await axios.patch(
    `${API_URL}/products/${id}`,
    productData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const deleteProduct = async (
  id,
  token
) => {
  const response = await axios.delete(
    `${API_URL}/products/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const getManagerProducts = async (
  token
) => {
  const response = await axios.get(
    `${API_URL}/products/manager`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};