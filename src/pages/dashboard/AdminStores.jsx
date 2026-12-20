import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  CheckCircle2,
  Package,
  RefreshCw,
  Search,
  Store,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import {
  assignStoreManager,
  getAdminManagers,
  getAdminStores,
  updateStoreStatus,
} from "../../services/adminService";

function AdminStores() {
  const { token } = useAuth();

  const [stores, setStores] = useState([]);
  const [managers, setManagers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [updatingStoreId, setUpdatingStoreId] =
    useState(null);

  const [assigningStoreId, setAssigningStoreId] =
    useState(null);

  const [selectedManagerId, setSelectedManagerId] =
    useState("");

  const [managerModalStore, setManagerModalStore] =
    useState(null);

  const [loadingManagers, setLoadingManagers] =
    useState(false);

  const [error, setError] = useState("");

  // =========================================
  // LOAD STORES
  // =========================================

  const loadStores = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data =
          await getAdminStores(token);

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

  // =========================================
  // LOAD MANAGERS
  // =========================================

  const loadManagers = useCallback(async () => {
    try {
      setLoadingManagers(true);

      const data =
        await getAdminManagers(token);

      setManagers(data.managers || []);
    } catch (err) {
      console.error(
        "Failed to load managers:",
        err
      );

      toast.error(
        err.response?.data?.message ||
          "Failed to load store managers"
      );
    } finally {
      setLoadingManagers(false);
    }
  }, [token]);

  // =========================================
  // INITIAL LOAD
  // =========================================

  useEffect(() => {
    if (!token) return;

    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError("");

        const [storeData, managerData] =
          await Promise.all([
            getAdminStores(token),
            getAdminManagers(token),
          ]);

        setStores(
          storeData.stores || []
        );

        setManagers(
          managerData.managers || []
        );
      } catch (err) {
        console.error(
          "Failed to load admin stores data:",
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

    loadInitialData();
  }, [token]);

  // =========================================
  // STORE STATUS
  // =========================================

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

  // =========================================
  // OPEN MANAGER MODAL
  // =========================================

  const openManagerModal = async (store) => {
    setManagerModalStore(store);

    setSelectedManagerId(
      store.manager?._id
        ? String(store.manager._id)
        : ""
    );

    if (managers.length === 0) {
      await loadManagers();
    }
  };

  // =========================================
  // CLOSE MANAGER MODAL
  // =========================================

  const closeManagerModal = () => {
    if (assigningStoreId) return;

    setManagerModalStore(null);
    setSelectedManagerId("");
  };

  // =========================================
  // ASSIGN MANAGER
  // =========================================

  const handleAssignManager = async () => {
    if (!managerModalStore?._id) {
      return;
    }

    try {
      setAssigningStoreId(
        managerModalStore._id
      );

      const response =
        await assignStoreManager(
          managerModalStore._id,
          selectedManagerId || null,
          token
        );

      const assignedManager =
        response.manager || null;

      setStores((currentStores) =>
        currentStores.map((store) =>
          store._id ===
          managerModalStore._id
            ? {
                ...store,
                manager:
                  assignedManager,
              }
            : store
        )
      );

      toast.success(
        assignedManager
          ? "Store manager assigned successfully"
          : "Store manager removed successfully"
      );

      closeManagerModal();
    } catch (err) {
      console.error(
        "Failed to assign store manager:",
        err
      );

      toast.error(
        err.response?.data?.message ||
          "Failed to update store manager"
      );
    } finally {
      setAssigningStoreId(null);
    }
  };

  // =========================================
  // FILTER STORES
  // =========================================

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

  // =========================================
  // STATS
  // =========================================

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

  // =========================================
  // DATE FORMAT
  // =========================================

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

  // =========================================
  // LOADING
  // =========================================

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
      {/* =====================================
          HEADER
      ===================================== */}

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
          onClick={() =>
            loadStores(true)
          }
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

      {/* =====================================
          ERROR
      ===================================== */}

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

      {/* =====================================
          STATS
      ===================================== */}

      <div className="admin-stats-grid admin-store-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Store size={21} />
          </div>

          <div>
            <span>Total Stores</span>
            <strong>
              {totalStores}
            </strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon success">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Active Stores</span>
            <strong>
              {activeStores}
            </strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon warning">
            <UserX size={21} />
          </div>

          <div>
            <span>Inactive Stores</span>
            <strong>
              {inactiveStores}
            </strong>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">
            <Package size={21} />
          </div>

          <div>
            <span>Total Products</span>
            <strong>
              {totalProducts}
            </strong>
          </div>
        </div>
      </div>

      {/* =====================================
          SEARCH + FILTER
      ===================================== */}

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

      {/* =====================================
          STORE TABLE
      ===================================== */}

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
                        key={
                          store._id
                        }
                      >
                        {/* STORE */}

                        <td>
                          <div className="admin-store-name">
                            <div className="admin-store-avatar">
                              <Store
                                size={18}
                              />
                            </div>

                            <div>
                              <strong>
                                {
                                  storeName
                                }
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

                        {/* MANAGER */}

                        <td>
                          <div className="admin-manager-cell">
                            <div className="admin-manager-icon">
                              {store.manager ? (
                                <UserCheck
                                  size={16}
                                />
                              ) : (
                                <UserPlus
                                  size={16}
                                />
                              )}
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

                              <button
                                type="button"
                                className="admin-manager-action"
                                onClick={() =>
                                  openManagerModal(
                                    store
                                  )
                                }
                              >
                                {store.manager
                                  ? "Change Manager"
                                  : "Assign Manager"}
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* PRODUCTS */}

                        <td>
                          <div className="admin-product-count">
                            <Package
                              size={16}
                            />

                            <strong>
                              {store.productCount ||
                                0}
                            </strong>
                          </div>
                        </td>

                        {/* STATUS */}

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

                        {/* CREATED */}

                        <td>
                          <span className="admin-created-date">
                            {formatDate(
                              store.createdAt
                            )}
                          </span>
                        </td>

                        {/* STORE ACTION */}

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

      {/* =====================================
          FOOTER
      ===================================== */}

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

      {/* =====================================
          MANAGER MODAL
      ===================================== */}

      {managerModalStore && (
        <div
          className="admin-manager-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeManagerModal();
            }
          }}
        >
          <div className="admin-manager-modal">
            <div className="admin-manager-modal-header">
              <div>
                <span className="admin-page-kicker">
                  STORE MANAGER
                </span>

                <h2>
                  {managerModalStore.manager
                    ? "Change Manager"
                    : "Assign Manager"}
                </h2>

                <p>
                  Choose an active Store Manager
                  for{" "}
                  <strong>
                    {managerModalStore.name ||
                      managerModalStore.storeName ||
                      "this store"}
                  </strong>
                  .
                </p>
              </div>

              <button
                type="button"
                className="admin-manager-modal-close"
                onClick={
                  closeManagerModal
                }
                disabled={
                  Boolean(
                    assigningStoreId
                  )
                }
                aria-label="Close manager modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-manager-modal-body">
              <label
                htmlFor="store-manager-select"
                className="admin-manager-select-label"
              >
                Store Manager
              </label>

              <select
                id="store-manager-select"
                className="admin-manager-select"
                value={selectedManagerId}
                onChange={(event) =>
                  setSelectedManagerId(
                    event.target.value
                  )
                }
                disabled={
                  loadingManagers ||
                  Boolean(
                    assigningStoreId
                  )
                }
              >
                <option value="">
                  {loadingManagers
                    ? "Loading managers..."
                    : "Select a Store Manager"}
                </option>

                {managers.map(
                  (manager) => (
                    <option
                      key={manager._id}
                      value={
                        manager._id
                      }
                    >
                      {manager.name ||
                        "Store Manager"}{" "}
                      —{" "}
                      {manager.email ||
                        "No email"}
                    </option>
                  )
                )}
              </select>

              {managers.length ===
                0 &&
                !loadingManagers && (
                  <div className="admin-manager-empty">
                    <UserX size={18} />

                    <span>
                      No active Store Manager
                      is available.
                    </span>
                  </div>
                )}

              <p className="admin-manager-select-help">
                Only active users with the
                <strong>
                  {" "}
                  Store Manager
                </strong>{" "}
                role can be assigned.
              </p>
            </div>

            <div className="admin-manager-modal-footer">
              <button
                type="button"
                className="admin-manager-cancel-button"
                onClick={
                  closeManagerModal
                }
                disabled={
                  Boolean(
                    assigningStoreId
                  )
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-manager-save-button"
                onClick={
                  handleAssignManager
                }
                disabled={
                  loadingManagers ||
                  Boolean(
                    assigningStoreId
                  ) ||
                  managers.length === 0
                }
              >
                {assigningStoreId ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="admin-spin"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <UserCheck
                      size={16}
                    />
                    Save Manager
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminStores;