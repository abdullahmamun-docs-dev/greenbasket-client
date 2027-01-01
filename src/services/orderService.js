import axios from "axios";

// =====================================================
// CUSTOMER ORDERS
// =====================================================

export const getOrdersByUser = async (
  userId,
  token
) => {
  const response = await axios.get(
    `/api/orders/user/${userId}`,
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
    }
  );

  return response.data;
};

// =====================================================
// CREATE ORDER
// =====================================================

export const createOrder = async (orderData) => {
  const response = await axios.post(
    "/api/orders",
    orderData,
    {
      withCredentials: true,
      headers: {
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
    `/api/orders/${orderId}/cancel`,
    {},
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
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
    "/api/orders/manager",
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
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
    `/api/orders/manager/${orderId}/status`,
    { status },
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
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
    "/api/orders/manager/stats",
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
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
    `/api/orders/manager/${orderId}/payment`,
    {},
    {
      withCredentials: true,
      headers: {
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },
    }
  );

  return response.data;
};