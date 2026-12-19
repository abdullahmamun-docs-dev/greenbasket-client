import {
  useEffect,
  useState,
} from "react";

import {
  Search,
  ShieldCheck,
  
  Users,
  UserCheck,
  UserX,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import {
  getAdminUsers,
  updateUserStatus,
} from "../../services/adminService";

function AdminUsers() {
  const { token } =
    useAuth();

  const [users, setUsers] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [roleFilter, setRoleFilter] =
    useState("All");

  const [isLoading, setIsLoading] =
    useState(true);

  const [updatingUserId, setUpdatingUserId] =
    useState(null);

  const loadUsers = async () => {
    if (!token) {
      return;
    }

    try {
      setIsLoading(true);

      const data =
        await getAdminUsers(
          token
        );

      setUsers(
        Array.isArray(data?.users)
          ? data.users
          : []
      );
    } catch (error) {
      console.error(
        "Failed to load users:",
        error
      );

      toast.error(
        error.response?.data
          ?.message ||
          "Failed to load users."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchUsers =
      async () => {
        if (!token) {
          if (!cancelled) {
            setIsLoading(false);
          }

          return;
        }

        try {
          setIsLoading(true);

          const data =
            await getAdminUsers(
              token
            );

          if (cancelled) {
            return;
          }

          setUsers(
            Array.isArray(
              data?.users
            )
              ? data.users
              : []
          );
        } catch (error) {
          if (cancelled) {
            return;
          }

          console.error(
            "Failed to load users:",
            error
          );

          toast.error(
            error.response?.data
              ?.message ||
              "Failed to load users."
          );
        } finally {
          if (!cancelled) {
            setIsLoading(false);
          }
        }
      };

    fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleStatusChange =
    async (
      userId,
      currentStatus,
      name
    ) => {
      const nextStatus =
        currentStatus ===
        "inactive"
          ? "active"
          : "inactive";

      const confirmed =
        window.confirm(
          `Are you sure you want to ${
            nextStatus === "active"
              ? "activate"
              : "deactivate"
          } ${name || "this manager"}?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setUpdatingUserId(
          userId
        );

        await updateUserStatus(
          userId,
          nextStatus,
          token
        );

        setUsers(
          (currentUsers) =>
            currentUsers.map(
              (user) =>
                String(
                  user._id
                ) === String(userId)
                  ? {
                      ...user,
                      status:
                        nextStatus,
                    }
                  : user
            )
        );

        toast.success(
          `Manager ${
            nextStatus === "active"
              ? "activated"
              : "deactivated"
          } successfully.`
        );
      } catch (error) {
        console.error(
          "Failed to update user status:",
          error
        );

        toast.error(
          error.response?.data
            ?.message ||
            "Failed to update manager status."
        );
      } finally {
        setUpdatingUserId(
          null
        );
      }
    };

  const filteredUsers =
    users.filter((user) => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      const matchesSearch =
        !search ||
        user.name
          ?.toLowerCase()
          .includes(search) ||
        user.email
          ?.toLowerCase()
          .includes(search);

      const matchesRole =
        roleFilter === "All" ||
        user.role === roleFilter;

      return (
        matchesSearch &&
        matchesRole
      );
    });

  const totalUsers =
    users.length;

  const totalManagers =
    users.filter(
      (user) =>
        user.role ===
        "Store Manager"
    ).length;

  const activeManagers =
    users.filter(
      (user) =>
        user.role ===
          "Store Manager" &&
        user.status !==
          "inactive"
    ).length;

  const inactiveManagers =
    users.filter(
      (user) =>
        user.role ===
          "Store Manager" &&
        user.status ===
          "inactive"
    ).length;

  const getInitials = (
    name
  ) => {
    if (!name) {
      return "U";
    }

    return name
      .split(" ")
      .slice(0, 2)
      .map(
        (part) =>
          part.charAt(0)
      )
      .join("")
      .toUpperCase();
  };

  return (
    <div className="dashboard-page admin-users-page">
      <div className="container">

        {/* HEADER */}

        <div className="admin-users-header">

          <div>
            <span className="section-eyebrow">
              USER MANAGEMENT
            </span>

            <h1 className="dashboard-title">
              Manage Users
            </h1>

            <p className="dashboard-description">
              View GreenBasket users and
              manage Store Manager access.
            </p>
          </div>

          <button
            type="button"
            className="admin-dashboard-refresh"
            onClick={loadUsers}
            disabled={isLoading}
          >
            <RefreshCw
              size={15}
              className={
                isLoading
                  ? "spin"
                  : ""
              }
            />

            Refresh
          </button>

        </div>

        {/* SUMMARY */}

        <div className="admin-users-summary">

          <div className="admin-user-summary-card">

            <div className="admin-user-summary-icon users">
              <Users size={18} />
            </div>

            <div>
              <span>
                Total Users
              </span>

              <strong>
                {isLoading
                  ? "—"
                  : totalUsers}
              </strong>
            </div>

          </div>

          <div className="admin-user-summary-card">

            <div className="admin-user-summary-icon managers">
              <ShieldCheck
                size={18}
              />
            </div>

            <div>
              <span>
                Store Managers
              </span>

              <strong>
                {isLoading
                  ? "—"
                  : totalManagers}
              </strong>
            </div>

          </div>

          <div className="admin-user-summary-card">

            <div className="admin-user-summary-icon active">
              <UserCheck
                size={18}
              />
            </div>

            <div>
              <span>
                Active Managers
              </span>

              <strong>
                {isLoading
                  ? "—"
                  : activeManagers}
              </strong>
            </div>

          </div>

          <div className="admin-user-summary-card">

            <div className="admin-user-summary-icon inactive">
              <UserX size={18} />
            </div>

            <div>
              <span>
                Inactive Managers
              </span>

              <strong>
                {isLoading
                  ? "—"
                  : inactiveManagers}
              </strong>
            </div>

          </div>

        </div>

        {/* FILTERS */}

        <div className="admin-users-toolbar">

          <div className="admin-users-search">

            <Search size={16} />

            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
            />

          </div>

          <select
            value={roleFilter}
            onChange={(event) =>
              setRoleFilter(
                event.target.value
              )
            }
            className="admin-users-role-filter"
          >
            <option value="All">
              All Roles
            </option>

            <option value="Normal User">
              Normal User
            </option>

            <option value="Store Manager">
              Store Manager
            </option>

            <option value="Admin">
              Admin
            </option>
          </select>

        </div>

        {/* TABLE */}

        <div className="admin-users-table-wrapper">

          {isLoading ? (
            <div className="admin-users-loading">
              <Users size={24} />

              <span>
                Loading users...
              </span>
            </div>
          ) : filteredUsers.length ===
            0 ? (
            <div className="admin-users-empty">
              <Users size={28} />

              <strong>
                No users found
              </strong>

              <span>
                Try changing your search
                or role filter.
              </span>
            </div>
          ) : (
            <table className="admin-users-table">

              <thead>
                <tr>
                  <th>
                    User
                  </th>

                  <th>
                    Email
                  </th>

                  <th>
                    Role
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map(
                  (user) => {
                    const isManager =
                      user.role ===
                      "Store Manager";

                    const isAdmin =
                      user.role ===
                      "Admin";

                    const isInactive =
                      user.status ===
                      "inactive";

                    return (
                      <tr
                        key={
                          user._id
                        }
                      >

                        <td>
                          <div className="admin-user-cell">

                            <div className="admin-user-avatar">
                              {user.photoURL ? (
                                <img
                                  src={
                                    user.photoURL
                                  }
                                  alt={
                                    user.name ||
                                    "User"
                                  }
                                />
                              ) : (
                                getInitials(
                                  user.name
                                )
                              )}
                            </div>

                            <div>
                              <strong>
                                {user.name ||
                                  "Unnamed User"}
                              </strong>

                              <span>
                                User ID:{" "}
                                {String(
                                  user._id
                                ).slice(
                                  -8
                                )}
                              </span>
                            </div>

                          </div>
                        </td>

                        <td>
                          <span className="admin-user-email">
                            {user.email ||
                              "N/A"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-user-role ${
                              isAdmin
                                ? "admin"
                                : isManager
                                ? "manager"
                                : "customer"
                            }`}
                          >
                            {user.role ||
                              "Normal User"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-user-status ${
                              isInactive
                                ? "inactive"
                                : "active"
                            }`}
                          >
                            <span />
                            {isInactive
                              ? "Inactive"
                              : "Active"}
                          </span>
                        </td>

                        <td>
                          {isManager ? (
                            <button
                              type="button"
                              className={`admin-user-action ${
                                isInactive
                                  ? "activate"
                                  : "deactivate"
                              }`}
                              onClick={() =>
                                handleStatusChange(
                                  user._id,
                                  user.status,
                                  user.name
                                )
                              }
                              disabled={
                                updatingUserId ===
                                user._id
                              }
                            >
                              {updatingUserId ===
                              user._id
                                ? "Updating..."
                                : isInactive
                                ? "Activate"
                                : "Deactivate"}
                            </button>
                          ) : isAdmin ? (
                            <span className="admin-protected-label">
                              Protected
                            </span>
                          ) : (
                            <span className="admin-no-action">
                              —
                            </span>
                          )}
                        </td>

                      </tr>
                    );
                  }
                )}
              </tbody>

            </table>
          )}

        </div>

      </div>
    </div>
  );
}

export default AdminUsers;