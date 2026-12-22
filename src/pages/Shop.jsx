import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getProducts } from "../services/productService-temp";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { toast } from "sonner";

import {
  Search,
  SlidersHorizontal,
  ShoppingCart,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function Shop() {
  const { addToCart } = useCart();

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All Products");
  const [sortOption, setSortOption] = useState("latest");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // ================= FETCH PRODUCTS =================
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Failed to load products:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // ================= SEARCH + CATEGORY FILTER =================
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      product.name?.toLowerCase().includes(search) ||
      product.category?.toLowerCase().includes(search) ||
      product.storeName?.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All Products" ||
      product.category?.toLowerCase() ===
        selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  // ================= SORT PRODUCTS =================
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === "price-low") {
      return (
        (a.discountedPrice ?? a.price) -
        (b.discountedPrice ?? b.price)
      );
    }

    if (sortOption === "price-high") {
      return (
        (b.discountedPrice ?? b.price) -
        (a.discountedPrice ?? a.price)
      );
    }

    if (sortOption === "discount") {
      const discountA =
        a.price > 0
          ? ((a.price - (a.discountedPrice ?? a.price)) /
              a.price) *
            100
          : 0;

      const discountB =
        b.price > 0
          ? ((b.price - (b.discountedPrice ?? b.price)) /
              b.price) *
            100
          : 0;

      return discountB - discountA;
    }

    return (
      new Date(b.createdAt || 0) -
      new Date(a.createdAt || 0)
    );
  });

  // ================= PAGINATION =================
  const totalPages = Math.ceil(
    sortedProducts.length / productsPerPage
  );

  const startIndex =
    (currentPage - 1) * productsPerPage;

  const currentProducts = sortedProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // ================= ADD TO CART =================
  const handleAddToCart = (product) => {
    addToCart(product);

    toast.success(`${product.name} added to cart`);
  };

  // ================= WISHLIST =================
  const handleWishlist = (product) => {
    const alreadyAdded = isInWishlist(product._id);

    toggleWishlist(product);

    if (alreadyAdded) {
      toast.info(`${product.name} removed from wishlist`);
    } else {
      toast.success(`${product.name} added to wishlist`);
    }
  };

  return (
    <div className="shop-page">
      {/* ================= SHOP HERO ================= */}
      <section className="shop-header">
        <div className="container">
          <span className="section-eyebrow">
            GreenBasket Marketplace
          </span>

          <h1 className="shop-title">
            Fresh Groceries, Just a Search Away
          </h1>

          <p className="shop-description">
            Browse fresh products from trusted local stores and
            find everything you need for your everyday shopping.
          </p>
        </div>
      </section>

      {/* ================= SHOP CONTENT ================= */}
      <section className="section shop-content-section">
        <div className="container">
          {/* ================= SEARCH & FILTER ================= */}
          <div className="shop-toolbar">
            <div className="shop-search-wrapper">
              <Search size={19} strokeWidth={2} />

              <input
                type="search"
                placeholder="Search groceries, fruits, vegetables..."
                aria-label="Search products"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <button
              type="button"
              className="filter-button"
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>
          </div>

          {/* ================= CATEGORY FILTER ================= */}
          <div className="shop-category-filter">
            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "All Products"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("All Products");
                setCurrentPage(1);
              }}
            >
              All Products
            </button>

            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "Vegetables"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("Vegetables");
                setCurrentPage(1);
              }}
            >
              Vegetables
            </button>

            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "Fruits"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("Fruits");
                setCurrentPage(1);
              }}
            >
              Fruits
            </button>

            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "Dairy"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("Dairy");
                setCurrentPage(1);
              }}
            >
              Dairy
            </button>

            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "Meat"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("Meat");
                setCurrentPage(1);
              }}
            >
              Meat
            </button>

            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "Bakery"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("Bakery");
                setCurrentPage(1);
              }}
            >
              Bakery
            </button>

            <button
              type="button"
              className={`category-filter ${
                selectedCategory === "Pantry"
                  ? "active"
                  : ""
              }`}
              onClick={() => {
                setSelectedCategory("Pantry");
                setCurrentPage(1);
              }}
            >
              Pantry
            </button>
          </div>

          {/* ================= PRODUCTS HEADER ================= */}
          <div className="shop-products-header">
            <div>
              <h2 className="shop-products-title">
                {searchTerm ||
                selectedCategory !== "All Products"
                  ? "Filtered Products"
                  : "All Products"}
              </h2>

              <p className="shop-products-count">
                {loading
                  ? "Loading products..."
                  : `${filteredProducts.length} products available`}
              </p>
            </div>

            {/* ================= SORT ================= */}
            <select
              className="shop-sort-select"
              aria-label="Sort products"
              value={sortOption}
              onChange={(event) => {
                setSortOption(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="latest">
                Latest
              </option>

              <option value="price-low">
                Price: Low to High
              </option>

              <option value="price-high">
                Price: High to Low
              </option>

              <option value="discount">
                Highest Discount
              </option>
            </select>
          </div>

          {/* ================= PRODUCT GRID ================= */}
          <div className="shop-products-grid">
            {/* ================= LOADING STATE ================= */}
            {loading && (
              <div className="shop-empty-state">
                <div className="shop-empty-icon">
                  🛒
                </div>

                <h3>Loading products...</h3>

                <p>
                  Please wait while we load the latest
                  grocery products.
                </p>
              </div>
            )}

            {/* ================= ERROR STATE ================= */}
            {!loading && error && (
              <div className="shop-empty-state">
                <div className="shop-empty-icon">
                  ⚠️
                </div>

                <h3>Something went wrong</h3>

                <p>{error}</p>
              </div>
            )}

            {/* ================= NO PRODUCTS ================= */}
            {!loading &&
              !error &&
              products.length === 0 && (
                <div className="shop-empty-state">
                  <div className="shop-empty-icon">
                    🛒
                  </div>

                  <h3>No products available</h3>

                  <p>
                    There are currently no grocery
                    products available.
                  </p>
                </div>
              )}

            {/* ================= NO FILTER RESULTS ================= */}
            {!loading &&
              !error &&
              products.length > 0 &&
              filteredProducts.length === 0 && (
                <div className="shop-empty-state">
                  <div className="shop-empty-icon">
                    🔍
                  </div>

                  <h3>No products found</h3>

                  <p>
                    We couldn't find any products matching
                    your search or category.
                  </p>
                </div>
              )}

            {/* ================= PRODUCT CARDS ================= */}
            {!loading &&
              !error &&
              currentProducts.length > 0 &&
              currentProducts.map((product) => {
                const inWishlist = isInWishlist(product._id);

                return (
                  <article
                    key={product._id}
                    className="product-card"
                  >
                    {/* Product Image */}
                    <div className="product-card-image-wrapper">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="product-card-image"
                        />
                      ) : (
                        <div className="product-card-image-placeholder">
                          🛒
                        </div>
                      )}

                      {/* Discount Badge */}
                      {product.discountedPrice &&
                        product.discountedPrice <
                          product.price && (
                          <span className="product-discount-badge">
                            {Math.round(
                              ((product.price -
                                product.discountedPrice) /
                                product.price) *
                                100
                            )}
                            % OFF
                          </span>
                        )}

                      {/* Wishlist Button */}
                      <button
                        type="button"
                        className={`product-wishlist-button ${
                          inWishlist ? "active" : ""
                        }`}
                        aria-label={
                          inWishlist
                            ? `Remove ${product.name} from wishlist`
                            : `Add ${product.name} to wishlist`
                        }
                        onClick={() =>
                          handleWishlist(product)
                        }
                      >
                        <Heart
                          size={19}
                          fill={
                            inWishlist
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>
                    </div>

                    {/* Product Content */}
                    <div className="product-card-content">
                      <span className="product-category">
                        {product.category}
                      </span>

                      <h3 className="product-name">
                        {product.name}
                      </h3>

                      <p className="product-store">
                        {product.storeName ||
                          "GreenBasket Store"}
                      </p>

                      {/* Unit & Availability */}
                      <div className="product-meta">
                        <span>
                          {product.unit || "unit"}
                        </span>

                        <span
                          className={
                            product.stock > 0
                              ? "product-available"
                              : "product-out-of-stock"
                          }
                        >
                          {product.stock > 0
                            ? `${product.stock} available`
                            : "Out of stock"}
                        </span>
                      </div>

                      {/* Price */}
                      <div className="product-price">
                        {product.discountedPrice &&
                          product.discountedPrice <
                            product.price ? (
                          <>
                            <span className="product-current-price">
                              ৳{product.discountedPrice}
                            </span>

                            <span className="product-original-price">
                              ৳{product.price}
                            </span>
                          </>
                        ) : (
                          <span className="product-current-price">
                            ৳{product.price}
                          </span>
                        )}
                      </div>

                      {/* View Details */}
                      <Link
                        to={`/shop/${product._id}`}
                        className="product-details-button"
                      >
                        View Details
                      </Link>

                      {/* Add to Cart */}
                      <button
                        type="button"
                        className="product-cart-button"
                        disabled={
                          !product.stock ||
                          product.stock <= 0
                        }
                        onClick={() =>
                          handleAddToCart(product)
                        }
                      >
                        <ShoppingCart size={17} />

                        {product.stock > 0
                          ? "Add to Cart"
                          : "Out of Stock"}
                      </button>
                    </div>
                  </article>
                );
              })}
          </div>

          {/* ================= PAGINATION ================= */}
          {!loading &&
            !error &&
            sortedProducts.length > productsPerPage && (
              <div className="shop-pagination">
                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
                  }
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <div className="pagination-pages">
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`pagination-page ${
                        currentPage === page
                          ? "active"
                          : ""
                      }`}
                      onClick={() =>
                        setCurrentPage(page)
                      }
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
                  }
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
        </div>
      </section>
    </div>
  );
}

export default Shop;