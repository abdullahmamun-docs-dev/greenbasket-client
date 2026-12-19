import axios from "axios";

const API_URL =
  "http://localhost:5000/api";

export const getAdminOverview =
  async (token) => {
    if (!token) {
      throw new Error(
        "Authentication token is missing"
      );
    }

    const response =
      await axios.get(
        `${API_URL}/admin/overview`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const getAdminUsers =
  async (token) => {
    if (!token) {
      throw new Error(
        "Authentication token is missing"
      );
    }

    const response =
      await axios.get(
        `${API_URL}/admin/users`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const updateUserStatus =
  async (
    userId,
    status,
    token
  ) => {
    if (!token) {
      throw new Error(
        "Authentication token is missing"
      );
    }

    const response =
      await axios.patch(
        `${API_URL}/admin/users/${userId}/status`,
        {
          status,
        },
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
  export const getAdminStores =
  async (token) => {
    if (!token) {
      throw new Error(
        "Authentication token is missing"
      );
    }

    const response =
      await axios.get(
        `${API_URL}/admin/stores`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const updateStoreStatus =
  async (
    storeId,
    status,
    token
  ) => {
    if (!token) {
      throw new Error(
        "Authentication token is missing"
      );
    }

    const response =
      await axios.patch(
        `${API_URL}/admin/stores/${storeId}/status`,
        {
          status,
        },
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
  export const getAdminTransactions =
  async (token) => {
    if (!token) {
      throw new Error(
        "Authentication token is missing"
      );
    }

    const response =
      await axios.get(
        `${API_URL}/orders/admin/transactions`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };