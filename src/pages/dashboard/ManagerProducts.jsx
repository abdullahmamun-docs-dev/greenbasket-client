import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import {
  AlertTriangle,
  Boxes,
  Edit3,
  Filter,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  getManagerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService-temp";

function ManagerProducts() {
  const token = localStorage.getItem("greenbasket-token");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Product filters
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      if (!token) {
        if (!cancelled) {
          setProducts([]);
          setIsLoading(false);
        }

        return;
      }

      try {
        const data = await getManagerProducts(token);

        if (cancelled) {
          return;
        }

        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load products:",
          error.response?.data || error
        );

        toast.error(
          error.response?.data?.message ||
          "Failed to load products."
        );

        setProducts([]);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const totalProducts = products.length;

  const availableProducts = products.filter(
    (product) => Number(product.stock) > 0
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
  ).length;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category?.trim())
          .filter(Boolean)
      ),
    ];

    return uniqueCategories.sort((a, b) =>
      a.localeCompare(b)
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm
      .trim()
      .toLowerCase();

    const filtered = products.filter((product) => {
      const name = String(product.name || "").toLowerCase();
      const category = String(
        product.category || ""
      ).toLowerCase();
      const storeName = String(
        product.storeName || ""
      ).toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        name.includes(normalizedSearch) ||
        category.includes(normalizedSearch) ||
        storeName.includes(normalizedSearch);

      const matchesCategory =
        categoryFilter === "all" ||
        String(product.category || "").toLowerCase() ===
        categoryFilter.toLowerCase();

      const stock = Number(product.stock || 0);

      let matchesStock = true;

      if (stockFilter === "available") {
        matchesStock = stock > 0;
      }

      if (stockFilter === "low") {
        matchesStock = stock > 0 && stock <= 5;
      }

      if (stockFilter === "out") {
        matchesStock = stock <= 0;
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "name-asc") {
        return String(a.name || "").localeCompare(
          String(b.name || "")
        );
      }

      if (sortBy === "name-desc") {
        return String(b.name || "").localeCompare(
          String(a.name || "")
        );
      }

      if (sortBy === "price-low") {
        return (
          Number(
            a.discountedPrice ?? a.price ?? 0
          ) -
          Number(
            b.discountedPrice ?? b.price ?? 0
          )
        );
      }

      if (sortBy === "price-high") {
        return (
          Number(
            b.discountedPrice ?? b.price ?? 0
          ) -
          Number(
            a.discountedPrice ?? a.price ?? 0
          )
        );
      }

      if (sortBy === "stock-low") {
        return (
          Number(a.stock || 0) -
          Number(b.stock || 0)
        );
      }

      if (sortBy === "stock-high") {
        return (
          Number(b.stock || 0) -
          Number(a.stock || 0)
        );
      }

      const dateA = new Date(
        a.createdAt || 0
      ).getTime();

      const dateB = new Date(
        b.createdAt || 0
      ).getTime();

      return dateB - dateA;
    });
  }, [
    products,
    searchTerm,
    categoryFilter,
    stockFilter,
    sortBy,
  ]);

  const refreshProducts = async () => {
    const data = await getManagerProducts(token);

    setProducts(Array.isArray(data) ? data : []);
  };

  const buildProductData = (data) => {
    const price = Number(data.price);

    const discountedPrice =
      data.discountedPrice !== undefined &&
        data.discountedPrice !== ""
        ? Number(data.discountedPrice)
        : price;

    return {
      name: data.name.trim(),
      category: data.category.trim(),
      description:
        data.description?.trim() || "",
      price,
      discountedPrice,
      unit: data.unit.trim(),
      stock: Number(data.stock),
      image: data.image?.trim() || "",
    };
  };

  const handleCreateProduct = async (data) => {
    try {
      setIsCreating(true);

      const productData = buildProductData(data);

      await createProduct(productData, token);

      toast.success(
        "Product created successfully."
      );

      await refreshProducts();

      reset();
      setIsAddModalOpen(false);
    } catch (error) {
      console.error(
        "Failed to create product:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to create product."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateProduct = async (data) => {
    if (!editingProduct) {
      return;
    }

    try {
      setIsUpdating(true);

      const productData = buildProductData(data);

      await updateProduct(
        editingProduct._id,
        productData,
        token
      );

      toast.success(
        "Product updated successfully."
      );

      await refreshProducts();

      reset();
      setEditingProduct(null);
    } catch (error) {
      console.error(
        "Failed to update product:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to update product."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deletingProduct) {
      return;
    }

    try {
      setIsDeleting(true);

      await deleteProduct(
        deletingProduct._id,
        token
      );

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) =>
            product._id !==
            deletingProduct._id
        )
      );

      toast.success(
        "Product deleted successfully."
      );

      setDeletingProduct(null);
    } catch (error) {
      console.error(
        "Failed to delete product:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to delete product."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenAddModal = () => {
    reset({
      name: "",
      category: "",
      description: "",
      price: "",
      discountedPrice: "",
      unit: "",
      stock: "",
      image: "",
    });

    setEditingProduct(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    if (isCreating) {
      return;
    }

    reset();
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (product) => {
    setIsAddModalOpen(false);
    setEditingProduct(product);

    reset({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      price: product.price ?? "",
      discountedPrice:
        product.discountedPrice ??
        product.price ??
        "",
      unit: product.unit || "",
      stock: product.stock ?? "",
      image: product.image || "",
    });
  };

  const handleCloseEditModal = () => {
    if (isUpdating) {
      return;
    }

    reset();
    setEditingProduct(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("all");
    setStockFilter("all");
    setSortBy("newest");
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    categoryFilter !== "all" ||
    stockFilter !== "all" ||
    sortBy !== "newest";

  const getStockStatus = (stock) => {
    const value = Number(stock);

    if (value <= 0) {
      return {
        label: "Out of Stock",
        className: "out",
      };
    }

    if (value <= 5) {
      return {
        label: "Low Stock",
        className: "low",
      };
    }

    return {
      label: "In Stock",
      className: "available",
    };
  };

  const calculateDiscount = (
    price,
    discountedPrice
  ) => {
    const original = Number(price);
    const discounted = Number(discountedPrice);

    if (
      !original ||
      discounted >= original
    ) {
      return 0;
    }

    return Math.round(
      ((original - discounted) /
        original) *
      100
    );
  };

  const renderProductForm = (mode) => {
    const isEdit = mode === "edit";

    return (
      <form
        className="manager-product-form"
        onSubmit={handleSubmit(
          isEdit
            ? handleUpdateProduct
            : handleCreateProduct
        )}
      >
        <div className="manager-product-form-grid">
          <div className="manager-product-form-group">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-name"
                  : "product-name"
              }
            >
              Product Name
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-name"
                  : "product-name"
              }
              type="text"
              placeholder="e.g. Fresh Apples"
              {...register("name", {
                required:
                  "Product name is required",
                minLength: {
                  value: 2,
                  message:
                    "Product name must contain at least 2 characters",
                },
              })}
            />

            {errors.name && (
              <span className="form-error">
                {errors.name.message}
              </span>
            )}
          </div>

          <div className="manager-product-form-group">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-category"
                  : "product-category"
              }
            >
              Category
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-category"
                  : "product-category"
              }
              type="text"
              placeholder="e.g. Fruits"
              {...register("category", {
                required:
                  "Category is required",
              })}
            />

            {errors.category && (
              <span className="form-error">
                {errors.category.message}
              </span>
            )}
          </div>

          <div className="manager-product-form-group manager-product-form-full">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-description"
                  : "product-description"
              }
            >
              Description
            </label>

            <textarea
              id={
                isEdit
                  ? "edit-product-description"
                  : "product-description"
              }
              rows="4"
              placeholder="Write a short product description..."
              {...register("description")}
            />
          </div>

          <div className="manager-product-form-group">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-price"
                  : "product-price"
              }
            >
              Price
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-price"
                  : "product-price"
              }
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              {...register("price", {
                required: "Price is required",
                min: {
                  value: 0,
                  message:
                    "Price cannot be negative",
                },
              })}
            />

            {errors.price && (
              <span className="form-error">
                {errors.price.message}
              </span>
            )}
          </div>

          <div className="manager-product-form-group">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-discounted-price"
                  : "product-discounted-price"
              }
            >
              Discounted Price
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-discounted-price"
                  : "product-discounted-price"
              }
              type="number"
              min="0"
              step="0.01"
              placeholder="Optional"
              {...register(
                "discountedPrice",
                {
                  min: {
                    value: 0,
                    message:
                      "Discounted price cannot be negative",
                  },
                }
              )}
            />

            {errors.discountedPrice && (
              <span className="form-error">
                {
                  errors.discountedPrice
                    .message
                }
              </span>
            )}
          </div>

          <div className="manager-product-form-group">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-unit"
                  : "product-unit"
              }
            >
              Unit
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-unit"
                  : "product-unit"
              }
              type="text"
              placeholder="e.g. kg, piece, liter"
              {...register("unit", {
                required: "Unit is required",
              })}
            />

            {errors.unit && (
              <span className="form-error">
                {errors.unit.message}
              </span>
            )}
          </div>

          <div className="manager-product-form-group">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-stock"
                  : "product-stock"
              }
            >
              Stock
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-stock"
                  : "product-stock"
              }
              type="number"
              min="0"
              placeholder="0"
              {...register("stock", {
                required: "Stock is required",
                min: {
                  value: 0,
                  message:
                    "Stock cannot be negative",
                },
              })}
            />

            {errors.stock && (
              <span className="form-error">
                {errors.stock.message}
              </span>
            )}
          </div>

          <div className="manager-product-form-group manager-product-form-full">
            <label
              htmlFor={
                isEdit
                  ? "edit-product-image"
                  : "product-image"
              }
            >
              Image URL
            </label>

            <input
              id={
                isEdit
                  ? "edit-product-image"
                  : "product-image"
              }
              type="url"
              placeholder="https://example.com/product-image.jpg"
              {...register("image")}
            />

            <span className="manager-product-field-hint">
              Use a direct image URL ending
              with .jpg, .jpeg, .png, or .webp.
            </span>
          </div>
        </div>

        <div className="manager-product-form-actions">
          <button
            type="button"
            className="manager-product-cancel-button"
            onClick={
              isEdit
                ? handleCloseEditModal
                : handleCloseAddModal
            }
            disabled={
              isEdit
                ? isUpdating
                : isCreating
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="manager-product-submit-button"
            disabled={
              isEdit
                ? isUpdating
                : isCreating
            }
          >
            {isEdit
              ? isUpdating
                ? "Updating..."
                : "Update Product"
              : isCreating
                ? "Creating..."
                : "Create Product"}
          </button>
        </div>
      </form>
    );
  };

  return (
    <>
      {isAddModalOpen && (
        <div
          className="manager-product-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              handleCloseAddModal();
            }
          }}
        >
          <div className="manager-product-modal">
            <div className="manager-product-modal-header">
              <div>
                <span className="section-eyebrow">
                  PRODUCT MANAGEMENT
                </span>

                <h2>Add New Product</h2>

                <p>
                  Add a new product to your
                  store inventory.
                </p>
              </div>

              <button
                type="button"
                className="manager-product-modal-close"
                onClick={
                  handleCloseAddModal
                }
                aria-label="Close add product modal"
              >
                <X size={18} />
              </button>
            </div>

            {renderProductForm("add")}
          </div>
        </div>
      )}

      {editingProduct && (
        <div
          className="manager-product-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              handleCloseEditModal();
            }
          }}
        >
          <div className="manager-product-modal">
            <div className="manager-product-modal-header">
              <div>
                <span className="section-eyebrow">
                  PRODUCT MANAGEMENT
                </span>

                <h2>Edit Product</h2>

                <p>
                  Update product information,
                  pricing, and inventory.
                </p>
              </div>

              <button
                type="button"
                className="manager-product-modal-close"
                onClick={
                  handleCloseEditModal
                }
                aria-label="Close edit product modal"
              >
                <X size={18} />
              </button>
            </div>

            {renderProductForm("edit")}
          </div>
        </div>
      )}

      {deletingProduct && (
        <div className="manager-product-modal-overlay">
          <div className="manager-product-delete-modal">
            <div className="manager-product-delete-icon">
              <Trash2 size={21} />
            </div>

            <h2>Delete Product?</h2>

            <p>
              Are you sure you want to
              delete{" "}
              <strong>
                {deletingProduct.name}
              </strong>
              ? This action cannot be
              undone.
            </p>

            <div className="manager-product-delete-actions">
              <button
                type="button"
                className="manager-product-cancel-button"
                onClick={() =>
                  setDeletingProduct(null)
                }
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="manager-product-delete-confirm-button"
                onClick={
                  handleDeleteProduct
                }
                disabled={isDeleting}
              >
                {isDeleting
                  ? "Deleting..."
                  : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-page manager-products-page">
        <div className="container">
          <div className="manager-products-header">
            <div>
              <span className="section-eyebrow">
                PRODUCT MANAGEMENT
              </span>

              <h1 className="dashboard-title">
                Manage Products
              </h1>

              <p className="dashboard-description">
                Manage your store products,
                inventory, pricing, and
                availability.
              </p>
            </div>

            <button
              type="button"
              className="manager-product-add-button"
              onClick={
                handleOpenAddModal
              }
            >
              <Plus size={17} />
              <span>Add Product</span>
            </button>
          </div>

          <div className="manager-products-stats">
            <div className="manager-products-stat-card">
              <div className="manager-products-stat-icon">
                <Package size={19} />
              </div>

              <div>
                <span>Total Products</span>

                <strong>
                  {isLoading
                    ? "—"
                    : totalProducts}
                </strong>
              </div>
            </div>

            <div className="manager-products-stat-card">
              <div className="manager-products-stat-icon available">
                <Boxes size={19} />
              </div>

              <div>
                <span>Available</span>

                <strong>
                  {isLoading
                    ? "—"
                    : availableProducts}
                </strong>
              </div>
            </div>

            <div className="manager-products-stat-card">
              <div className="manager-products-stat-icon low">
                <AlertTriangle size={19} />
              </div>

              <div>
                <span>Low Stock</span>

                <strong>
                  {isLoading
                    ? "—"
                    : lowStockProducts}
                </strong>
              </div>
            </div>

            <div className="manager-products-stat-card">
              <div className="manager-products-stat-icon out">
                <XCircle size={19} />
              </div>

              <div>
                <span>Out of Stock</span>

                <strong>
                  {isLoading
                    ? "—"
                    : outOfStockProducts}
                </strong>
              </div>
            </div>
          </div>
          <section className="manager-products-section">

            <div className="manager-products-section-header">

              <div className="manager-products-section-heading">

                <div className="manager-products-section-title-row">
                  <span className="section-eyebrow">
                    INVENTORY
                  </span>

                  {!isLoading && products.length > 0 && (
                    <span className="manager-products-count">
                      {filteredProducts.length === products.length
                        ? `${products.length} Products`
                        : `${filteredProducts.length} of ${products.length}`}
                    </span>
                  )}
                </div>

                <h2>Store Products</h2>

                <p>
                  Manage your store inventory, pricing,
                  availability, and product information.
                </p>

              </div>

            </div>

            {!isLoading && products.length > 0 && (
              <div className="manager-products-toolbar">

                <div className="manager-products-search">
                  <Search size={17} />

                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                    placeholder="Search products..."
                    aria-label="Search products"
                  />

                  {searchTerm && (
                    <button
                      type="button"
                      className="manager-products-search-clear"
                      onClick={() => setSearchTerm("")}
                      aria-label="Clear search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="manager-products-filter-group">

                  <div className="manager-products-filter-control">
                    <Filter size={15} />

                    <select
                      value={categoryFilter}
                      onChange={(event) =>
                        setCategoryFilter(event.target.value)
                      }
                      aria-label="Filter by category"
                    >
                      <option value="all">
                        All Categories
                      </option>

                      {categories.map((category) => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="manager-products-filter-control">
                    <Boxes size={15} />

                    <select
                      value={stockFilter}
                      onChange={(event) =>
                        setStockFilter(event.target.value)
                      }
                      aria-label="Filter by stock"
                    >
                      <option value="all">
                        All Stock
                      </option>

                      <option value="available">
                        In Stock
                      </option>

                      <option value="low">
                        Low Stock
                      </option>

                      <option value="out">
                        Out of Stock
                      </option>
                    </select>
                  </div>

                  <div className="manager-products-filter-control">
                    <SlidersHorizontal size={15} />

                    <select
                      value={sortBy}
                      onChange={(event) =>
                        setSortBy(event.target.value)
                      }
                      aria-label="Sort products"
                    >
                      <option value="newest">
                        Newest First
                      </option>

                      <option value="name-asc">
                        Name A-Z
                      </option>

                      <option value="name-desc">
                        Name Z-A
                      </option>

                      <option value="price-low">
                        Price Low-High
                      </option>

                      <option value="price-high">
                        Price High-Low
                      </option>

                      <option value="stock-low">
                        Stock Low-High
                      </option>

                      <option value="stock-high">
                        Stock High-Low
                      </option>
                    </select>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="manager-products-clear-filter"
                      onClick={clearFilters}
                    >
                      <X size={14} />
                      Clear
                    </button>
                  )}

                </div>

              </div>
            )}

            {/* existing loading / empty / table code continues here */}
            {isLoading ? (
              <div className="manager-products-loading">
                <div className="manager-products-loading-icon">
                  <Package size={22} />
                </div>

                <div>
                  <strong>
                    Loading products...
                  </strong>

                  <span>
                    Please wait while we load
                    your store inventory.
                  </span>
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="manager-products-empty">
                <div className="manager-products-empty-icon">
                  <Package size={28} />
                </div>

                <h3>No products yet</h3>

                <p>
                  Add your first product to
                  start managing your store
                  inventory.
                </p>

                <button
                  type="button"
                  className="manager-product-empty-button"
                  onClick={
                    handleOpenAddModal
                  }
                >
                  <Plus size={15} />
                  Add Your First Product
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="manager-products-empty">
                <div className="manager-products-empty-icon">
                  <Search size={28} />
                </div>

                <h3>No matching products</h3>

                <p>
                  Try changing your search
                  or filter options.
                </p>

                <button
                  type="button"
                  className="manager-product-empty-button"
                  onClick={clearFilters}
                >
                  <X size={15} />
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="manager-products-table-wrapper">
                <table className="manager-products-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map(
                      (product) => {
                        const stockStatus =
                          getStockStatus(
                            product.stock
                          );

                        const discount =
                          calculateDiscount(
                            product.price,
                            product.discountedPrice
                          );

                        return (
                          <tr
                            key={
                              product._id
                            }
                          >
                            <td>
                              <div className="manager-product-info">
                                <div className="manager-product-image">
                                  {product.image ? (
                                    <img
                                      src={
                                        product.image
                                      }
                                      alt={
                                        product.name
                                      }
                                    />
                                  ) : (
                                    <Package
                                      size={19}
                                    />
                                  )}
                                </div>

                                <div className="manager-product-name">
                                  <strong>
                                    {
                                      product.name
                                    }
                                  </strong>

                                  <span>
                                    {product.unit ||
                                      "Unit"}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span className="manager-product-category">
                                {product.category ||
                                  "—"}
                              </span>
                            </td>

                            <td>
                              <div className="manager-product-pricing">
                                <strong>
                                  ৳
                                  {Number(
                                    product.discountedPrice ??
                                    product.price ??
                                    0
                                  ).toLocaleString()}
                                </strong>

                                {Number(
                                  product.discountedPrice
                                ) <
                                  Number(
                                    product.price
                                  ) && (
                                    <div>
                                      <span className="manager-product-original-price">
                                        ৳
                                        {Number(
                                          product.price ||
                                          0
                                        ).toLocaleString()}
                                      </span>

                                      {discount >
                                        0 && (
                                          <span className="manager-product-discount">
                                            -{discount}%
                                          </span>
                                        )}
                                    </div>
                                  )}
                              </div>
                            </td>

                            <td>
                              <div className="manager-product-stock-cell">
                                <strong>
                                  {Number(
                                    product.stock ||
                                    0
                                  ).toLocaleString()}
                                </strong>

                                <span>
                                  {product.unit ||
                                    "units"}
                                </span>
                              </div>
                            </td>

                            <td>
                              <span
                                className={`manager-product-availability manager-product-status-${stockStatus.className}`}
                              >
                                <span />
                                {
                                  stockStatus.label
                                }
                              </span>
                            </td>

                            <td>
                              <div className="manager-product-actions">
                                <button
                                  type="button"
                                  className="manager-product-edit"
                                  onClick={() =>
                                    handleOpenEditModal(
                                      product
                                    )
                                  }
                                  aria-label={`Edit ${product.name}`}
                                  title="Edit product"
                                >
                                  <Edit3
                                    size={15}
                                  />
                                </button>

                                <button
                                  type="button"
                                  className="manager-product-delete"
                                  onClick={() =>
                                    setDeletingProduct(
                                      product
                                    )
                                  }
                                  aria-label={`Delete ${product.name}`}
                                  title="Delete product"
                                >
                                  <Trash2
                                    size={15}
                                  />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

export default ManagerProducts;