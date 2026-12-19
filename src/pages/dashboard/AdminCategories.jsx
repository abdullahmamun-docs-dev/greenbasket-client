import {
  FolderTree,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Trash2,
  Power,
  Package,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
  updateCategoryStatus,
} from "../../services/categoryService";

import { useAuth } from "../../hooks/useAuth";

function AdminCategories() {
  const { token } = useAuth();

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [showModal, setShowModal] =
    useState(false);

  const [editingCategory, setEditingCategory] =
    useState(null);

  const [saving, setSaving] =
    useState(false);

  const [formData, setFormData] =
    useState({
      name: "",
      description: "",
    });

  // =========================================
  // LOAD CATEGORIES
  // =========================================

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "admin-categories",
      token,
    ],
    queryFn: () =>
      getCategories(token),
    enabled: Boolean(token),
  });

  const categories = useMemo(
    () => data?.categories || [],
    [data]
  );

  // =========================================
  // FILTER CATEGORIES
  // =========================================

  const filteredCategories =
    useMemo(() => {
      const search =
        searchTerm.toLowerCase();

      return categories.filter(
        (category) => {
          const matchesSearch =
            category.name
              ?.toLowerCase()
              .includes(search) ||
            category.description
              ?.toLowerCase()
              .includes(search);

          const matchesStatus =
            statusFilter === "all" ||
            category.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      categories,
      searchTerm,
      statusFilter,
    ]);

  // =========================================
  // STATISTICS
  // =========================================

  const totalProducts =
    categories.reduce(
      (total, category) =>
        total +
        (category.productCount || 0),
      0
    );

  const activeCategories =
    categories.filter(
      (category) =>
        category.status === "active"
    ).length;

  const inactiveCategories =
    categories.filter(
      (category) =>
        category.status === "inactive"
    ).length;

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = async () => {
    try {
      await refetch();

      toast.success(
        "Categories refreshed"
      );
    } catch (err) {
      console.error(
        "Failed to refresh categories:",
        err
      );

      toast.error(
        "Failed to refresh categories"
      );
    }
  };

  // =========================================
  // CREATE MODAL
  // =========================================

  const openCreateModal = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      description: "",
    });

    setShowModal(true);
  };

  // =========================================
  // EDIT MODAL
  // =========================================

  const openEditModal = (
    category
  ) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      description:
        category.description || "",
    });

    setShowModal(true);
  };

  // =========================================
  // CLOSE MODAL
  // =========================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);

    setFormData({
      name: "",
      description: "",
    });
  };

  // =========================================
  // FORM CHANGE
  // =========================================

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // =========================================
  // CREATE / UPDATE CATEGORY
  // =========================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const categoryName =
      formData.name.trim();

    if (!categoryName) {
      toast.error(
        "Category name is required"
      );

      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: categoryName,
        description:
          formData.description.trim(),
      };

      if (editingCategory) {
        await updateCategory(
          editingCategory._id,
          payload,
          token
        );

        toast.success(
          "Category updated successfully"
        );
      } else {
        await createCategory(
          payload,
          token
        );

        toast.success(
          "Category created successfully"
        );
      }

      closeModal();

      await refetch();
    } catch (err) {
      console.error(
        "Failed to save category:",
        err
      );

      toast.error(
        err.response?.data?.message ||
          "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // STATUS CHANGE
  // =========================================

  const handleStatusChange =
    async (category) => {
      const nextStatus =
        category.status === "active"
          ? "inactive"
          : "active";

      try {
        await updateCategoryStatus(
          category._id,
          nextStatus,
          token
        );

        toast.success(
          `Category ${
            nextStatus === "active"
              ? "activated"
              : "deactivated"
          } successfully`
        );

        await refetch();
      } catch (err) {
        console.error(
          "Failed to update category status:",
          err
        );

        toast.error(
          err.response?.data?.message ||
            "Failed to update category status"
        );
      }
    };

  // =========================================
  // DELETE CATEGORY
  // =========================================

  const handleDelete = async (
    category
  ) => {
    const confirmed =
      window.confirm(
        `Delete "${category.name}"?`
      );

    if (!confirmed) return;

    try {
      await deleteCategory(
        category._id,
        token
      );

      toast.success(
        "Category deleted successfully"
      );

      await refetch();
    } catch (err) {
      console.error(
        "Failed to delete category:",
        err
      );

      toast.error(
        err.response?.data?.message ||
          "Failed to delete category"
      );
    }
  };

  return (
    <div className="dashboard-page admin-categories-page">

      {/* =========================================
          HEADER
      ========================================= */}

      <div className="dashboard-page-header">
        <span className="dashboard-eyebrow">
          CATEGORY MANAGEMENT
        </span>

        <h1>Categories</h1>

        <p>
          Manage grocery categories,
          product organization and
          category availability.
        </p>
      </div>

      {/* =========================================
          TOOLBAR
      ========================================= */}

      <div className="admin-categories-toolbar">

        <div className="admin-categories-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
          />
        </div>

        <div className="admin-categories-toolbar-buttons">

          <button
            type="button"
            className="dashboard-secondary-button"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCw
              size={17}
              className={
                isFetching
                  ? "spin"
                  : ""
              }
            />

            {isFetching
              ? "Refreshing..."
              : "Refresh"}
          </button>

          <button
            type="button"
            className="dashboard-primary-button"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Add Category
          </button>

        </div>
      </div>

      {/* =========================================
          STATISTICS
      ========================================= */}

      <div className="admin-category-stat-grid">

        <div className="admin-category-stat-card">
          <div className="admin-category-stat-icon">
            <FolderTree size={20} />
          </div>

          <div>
            <span>
              Total Categories
            </span>

            <strong>
              {categories.length}
            </strong>
          </div>
        </div>

        <div className="admin-category-stat-card">
          <div className="admin-category-stat-icon">
            <Power size={20} />
          </div>

          <div>
            <span>
              Active Categories
            </span>

            <strong>
              {activeCategories}
            </strong>
          </div>
        </div>

        <div className="admin-category-stat-card">
          <div className="admin-category-stat-icon">
            <Package size={20} />
          </div>

          <div>
            <span>
              Products
            </span>

            <strong>
              {totalProducts}
            </strong>
          </div>
        </div>

        <div className="admin-category-stat-card">
          <div className="admin-category-stat-icon">
            <FolderTree size={20} />
          </div>

          <div>
            <span>
              Inactive
            </span>

            <strong>
              {inactiveCategories}
            </strong>
          </div>
        </div>

      </div>

      {/* =========================================
          FILTER
      ========================================= */}

      <div className="admin-category-filter-bar">

        {[
          ["all", "All"],
          ["active", "Active"],
          ["inactive", "Inactive"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={
              statusFilter === value
                ? "active"
                : ""
            }
            onClick={() =>
              setStatusFilter(value)
            }
          >
            {label}
          </button>
        ))}

      </div>

      {/* =========================================
          LOADING / ERROR / TABLE
      ========================================= */}

      {isLoading ? (
        <div className="admin-category-state">

          <RefreshCw
            size={28}
            className="spin"
          />

          <h3>
            Loading categories...
          </h3>

          <p>
            Please wait while we load
            category data.
          </p>

        </div>
      ) : error ? (

        <div className="admin-category-state error">

          <h3>
            Unable to load categories
          </h3>

          <p>
            {error.response?.data?.message ||
              "Failed to load categories"}
          </p>

          <button
            type="button"
            className="dashboard-primary-button"
            onClick={handleRefresh}
          >
            Try Again
          </button>

        </div>

      ) : filteredCategories.length === 0 ? (

        <div className="admin-category-state">

          <FolderTree size={34} />

          <h3>
            No categories found
          </h3>

          <p>
            Try changing your search
            or create a new category.
          </p>

        </div>

      ) : (

        <div className="admin-category-table-wrapper">

          <table className="admin-category-table">

            <thead>
              <tr>
                <th>Category</th>
                <th>Description</th>
                <th>Products</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredCategories.map(
                (category) => (
                  <tr
                    key={category._id}
                  >

                    <td>

                      <div className="admin-category-name">

                        <div className="admin-category-icon">
                          <FolderTree
                            size={18}
                          />
                        </div>

                        <div>

                          <strong>
                            {category.name}
                          </strong>

                          <span>
                            ID:{" "}
                            {String(
                              category._id
                            ).slice(-8)}
                          </span>

                        </div>

                      </div>

                    </td>

                    <td>

                      <span className="admin-category-description">
                        {category.description ||
                          "No description"}
                      </span>

                    </td>

                    <td>
                      <strong>
                        {category.productCount ||
                          0}
                      </strong>
                    </td>

                    <td>

                      <span
                        className={`admin-category-status ${
                          category.status
                        }`}
                      >
                        {category.status ===
                        "active"
                          ? "Active"
                          : "Inactive"}
                      </span>

                    </td>

                    <td>

                      <div className="admin-category-row-actions">

                        <button
                          type="button"
                          title="Edit"
                          onClick={() =>
                            openEditModal(
                              category
                            )
                          }
                        >
                          <Pencil
                            size={16}
                          />
                        </button>

                        <button
                          type="button"
                          title={
                            category.status ===
                            "active"
                              ? "Deactivate"
                              : "Activate"
                          }
                          onClick={() =>
                            handleStatusChange(
                              category
                            )
                          }
                        >
                          <Power
                            size={16}
                          />
                        </button>

                        <button
                          type="button"
                          className="danger"
                          title="Delete"
                          onClick={() =>
                            handleDelete(
                              category
                            )
                          }
                        >
                          <Trash2
                            size={16}
                          />
                        </button>

                      </div>

                    </td>

                  </tr>
                )
              )}

            </tbody>

          </table>

        </div>
      )}

      {/* =========================================
          FOOTER
      ========================================= */}

      <div className="admin-category-footer">

        Showing{" "}
        <strong>
          {filteredCategories.length}
        </strong>{" "}
        of{" "}
        <strong>
          {categories.length}
        </strong>{" "}
        categories

      </div>

      {/* =========================================
          MODAL
      ========================================= */}

      {showModal && (

        <div
          className="admin-category-modal-overlay"
          onMouseDown={closeModal}
        >

          <div
            className="admin-category-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >

            <div className="admin-category-modal-header">

              <div>

                <span className="dashboard-eyebrow">
                  CATEGORY
                </span>

                <h2>
                  {editingCategory
                    ? "Edit Category"
                    : "Add Category"}
                </h2>

              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
              >
                ×
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
            >

              <label>
                Category Name

                <input
                  name="name"
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="e.g. Fruits & Vegetables"
                  disabled={saving}
                />

              </label>

              <label>
                Description

                <textarea
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="e.g. Fresh fruits, vegetables and seasonal produce"
                  rows="4"
                  disabled={saving}
                />

              </label>

              <div className="admin-category-modal-actions">

                <button
                  type="button"
                  className="dashboard-secondary-button"
                  onClick={
                    closeModal
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="dashboard-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                    ? "Update Category"
                    : "Create Category"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default AdminCategories;