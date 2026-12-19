import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Package,
  RefreshCw,
  Search,
  Store,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";
import {
  getAdminStores,
  updateStoreStatus,
} from "../../services/adminService";

function AdminStores() {
  const { token } = useAuth();

  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingStoreId, setUpdatingStoreId] = useState(null);
  const [error, setError] = useState("");

  const loadStores = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await getAdminStores(token);

        setStores(data.stores || []);
      } catch (err) {
        console.error(
          "Failed to load admin stores:",
          err
        );

        const message =
          err.response?.data?.message ||
          "Failed to load stores";

        setError(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (!token) return;

    const loadInitialStores = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminStores(token);

        setStores(data.stores || []);
      } catch (err) {
        console.error(
          "Failed to load admin stores:",
          err
        );

        setError(
          err.response?.data?.message ||
            "Failed to load stores"
        );
      } finally {
        setLoading(false);
      }
    };

    loadInitialStores();
  }, [token]);

  const handleStatusChange = async (
    storeId,
    currentStatus
  ) => {
    const nextStatus =
      currentStatus === "active"
        ? "inactive"
        : "active";

    try {
      setUpdatingStoreId(storeId);

      await updateStoreStatus(
        storeId,
        nextStatus,
        token
      );

      setStores((currentStores) =>
        currentStores.map((store) =>
          store._id === storeId
            ? {
                ...store,
                status: nextStatus,
              }
            : store
        )
      );

      toast.success(
        `Store ${
          nextStatus === "active"
            ? "activated"
            : "deactivated"
        } successfully`
      );
    } catch (err) {
      console.error(
        "Failed to update store status:",
        err
      );

      toast.error(
        err.response?.data?.message ||
          "Failed to update store status"
      );
    } finally {
      setUpdatingStoreId(null);
    }
  };

  const filteredStores = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return stores.filter((store) => {
      const storeName =
        store.name ||
        store.storeName ||
        "";

      const managerName =
        store.manager?.name || "";

      const managerEmail =
        store.manager?.email || "";

      const matchesSearch =
        !search ||
        storeName
          .toLowerCase()
          .includes(search) ||
        managerName
          .toLowerCase()
          .includes(search) ||
        managerEmail
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        store.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    stores,
    searchTerm,
    statusFilter,
  ]);

  const totalStores = stores.length;

  const activeStores = stores.filter(
    (store) =>
      store.status === "active"
  ).length;

  const inactiveStores =
    stores.filter(
      (store) =>
        store.status === "inactive"
    ).length;

  const totalProducts =
    stores.reduce(
      (total, store) =>
        total +
        Number(
          store.productCount || 0
        ),
      0
    );

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "—";
    }

    return parsedDate.toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  if (loading) {
    return (
      <div className="dashboard-page admin-stores-page">
        <div className="dashboard-page-header">
          <span className="admin-page-kicker">
            STORE MANAGEMENT
          </span>

          <h1>Stores</h1>

          <p>
            Manage grocery stores and their
            platform status.
          </p>
        </div>

        <div className="admin-stores-loading">
          <div className="admin-loading-spinner">
            <RefreshCw size={24} />
          </div>

          <p>Loading stores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page admin-stores-page">
      <div className="dashboard-page-header admin-stores-header">
        <div>
          <span className="admin-page-kicker">
            STORE MANAGEMENT
          </span>

          <h1>Stores</h1>

          <p>
            Monitor grocery stores, managers,
            inventory and store availability.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={() => loadStores(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={
              refreshing
                ? "admin-spin"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="admin-error-state">
          <div className="admin-error-icon">
            <Building2 size={22} />
          </div>

          <div>
            <strong>
              Unable to load stores
            </strong>

            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              loadStores(false)
            }
          >
            Try Again
          </button>
        </div>
      )}

      <div className="admin-stats-grid admin-store-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Store size={21} />
          </div>

          <div>
            <span>Total Stores</span>
            <strong>{totalStores}</strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon success">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Active Stores</span>
            <strong>{activeStores}</strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon warning">
            <UserX size={21} />
          </div>

          <div>
            <span>Inactive Stores</span>
            <strong>{inactiveStores}</strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">
            <Package size={21} />
          </div>

          <div>
            <span>Total Products</span>
            <strong>{totalProducts}</strong>
          </div>
        </div>
      </div>

      <div className="admin-store-toolbar">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search store or manager..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
          />
        </div>

        <div className="admin-filter-buttons">
          <button
            type="button"
            className={
              statusFilter === "all"
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter("all")
            }
          >
            All
          </button>

          <button
            type="button"
            className={
              statusFilter === "active"
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter("active")
            }
          >
            Active
          </button>

          <button
            type="button"
            className={
              statusFilter === "inactive"
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter("inactive")
            }
          >
            Inactive
          </button>
        </div>
      </div>

      <div className="admin-store-table-card">
        {filteredStores.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon">
              <Store size={26} />
            </div>

            <h3>
              No stores found
            </h3>

            <p>
              Try changing your search or
              status filter.
            </p>
          </div>
        ) : (
          <div className="admin-store-table-wrapper">
            <table className="admin-store-table">
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Manager</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStores.map(
                  (store) => {
                    const storeName =
                      store.name ||
                      store.storeName ||
                      "Unnamed Store";

                    const managerName =
                      store.manager
                        ?.name ||
                      "Not Assigned";

                    const managerEmail =
                      store.manager
                        ?.email ||
                      "—";

                    const isActive =
                      store.status ===
                      "active";

                    const isUpdating =
                      updatingStoreId ===
                      store._id;

                    return (
                      <tr
                        key={store._id}
                      >
                        <td>
                          <div className="admin-store-name">
                            <div className="admin-store-avatar">
                              <Store
                                size={18}
                              />
                            </div>

                            <div>
                              <strong>
                                {storeName}
                              </strong>

                              <span>
                                ID:{" "}
                                {String(
                                  store._id
                                ).slice(
                                  -8
                                )}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-manager-cell">
                            <div className="admin-manager-icon">
                              <UserCheck
                                size={16}
                              />
                            </div>

                            <div>
                              <strong>
                                {
                                  managerName
                                }
                              </strong>

                              <span>
                                {
                                  managerEmail
                                }
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-product-count">
                            <Package
                              size={16}
                            />

                            <strong>
                              {
                                store.productCount ||
                                0
                              }
                            </strong>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-store-status ${
                              isActive
                                ? "active"
                                : "inactive"
                            }`}
                          >
                            <span className="admin-status-dot" />

                            {isActive
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <span className="admin-created-date">
                            {formatDate(
                              store.createdAt
                            )}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`admin-store-action ${
                              isActive
                                ? "deactivate"
                                : "activate"
                            }`}
                            onClick={() =>
                              handleStatusChange(
                                store._id,
                                store.status
                              )
                            }
                            disabled={
                              isUpdating
                            }
                          >
                            {isUpdating ? (
                              <RefreshCw
                                size={15}
                                className="admin-spin"
                              />
                            ) : isActive ? (
                              <UserX
                                size={15}
                              />
                            ) : (
                              <UserCheck
                                size={15}
                              />
                            )}

                            {isUpdating
                              ? "Updating..."
                              : isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-store-footer">
        Showing{" "}
        <strong>
          {filteredStores.length}
        </strong>{" "}
        of{" "}
        <strong>
          {totalStores}
        </strong>{" "}
        stores
      </div>
    </div>
  );
}

export default AdminStores;