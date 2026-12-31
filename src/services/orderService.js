import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// =====================================================
// CUSTOMER ORDERS
// =====================================================

export const getOrdersByUser = async (
  userId,
  token
) => {
  const response = await axios.get(
    `${API_URL}/orders/user/${userId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// CREATE ORDER
// =====================================================

export const createOrder = async (
  orderData,
  token
) => {
  const response = await axios.post(
    "/api/orders",
    orderData,
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

// =====================================================
// CANCEL CUSTOMER ORDER
// =====================================================

export const cancelOrder = async (
  orderId,
  token
) => {
  const response = await axios.patch(
    `${API_URL}/orders/${orderId}/cancel`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// MANAGER ORDERS
// =====================================================

export const getManagerOrders = async (
  token
) => {
  const response = await axios.get(
    `${API_URL}/orders/manager`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// UPDATE MANAGER ORDER STATUS
// =====================================================

export const updateManagerOrderStatus = async (
  orderId,
  status,
  token
) => {
  const response = await axios.patch(
    `${API_URL}/orders/manager/${orderId}/status`,
    { status },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// =====================================================
// MANAGER STATISTICS
// =====================================================

export const getManagerStats = async (
  token
) => {
  const response = await axios.get(
    `${API_URL}/orders/manager/stats`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
// =====================================================
// MARK COD ORDER AS PAID
// =====================================================

export const markCodOrderAsPaid = async (
  orderId,
  token
) => {
  const response = await axios.patch(
    `${API_URL}/orders/manager/${orderId}/payment`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};