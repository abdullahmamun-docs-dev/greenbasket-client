import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { getProducts } from "../services/productService-temp";
import { useCart } from "../hooks/useCart";

const heroSlides = [
  {
    id: 1,
    badge: "Fresh groceries, simply delivered",
    title: "Fresh Groceries, Delivered to Your Door",
    description:
      "Shop fresh vegetables, fruits, dairy, and everyday essentials from trusted local stores.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=90",
  },
  {
    id: 2,
    badge: "Quality you can trust",
    title: "Better Ingredients, Better Everyday Living",
    description:
      "Discover quality grocery products at affordable prices and make every meal a little better.",
    image:
      "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1200&q=90",
  },
  {
    id: 3,
    badge: "Fast delivery, made simple",
    title: "Your Daily Essentials, Right on Time",
    description:
      "Order your everyday groceries online and enjoy a convenient delivery experience.",
    image:
      "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=1200&q=90",
  },
];

const categories = [
  {
    name: "Vegetables",
    subtitle: "Fresh & healthy",
    icon: "🥦",
  },
  {
    name: "Fruits",
    subtitle: "Fresh & seasonal",
    icon: "🍎",
  },
  {
    name: "Dairy",
    subtitle: "Daily essentials",
    icon: "🥛",
  },
  {
    name: "Meat",
    subtitle: "Fresh & quality",
    icon: "🍗",
  },
  {
    name: "Bakery",
    subtitle: "Freshly baked",
    icon: "🍞",
  },
  {
    name: "Pantry",
    subtitle: "Kitchen essentials",
    icon: "🥫",
  },
];

const benefits = [
  {
    icon: Leaf,
    title: "Fresh & Quality",
    description:
      "Shop quality grocery products from trusted local stores.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    description:
      "Enjoy a reliable and secure online grocery experience.",
  },
  {
    icon: Truck,
    title: "Convenient Delivery",
    description:
      "Get your everyday essentials delivered to your doorstep.",
  },
  {
    icon: Clock3,
    title: "Save Your Time",
    description:
      "Skip the queues and manage your grocery shopping online.",
  },
];

function Home() {
  const { addToCart } = useCart();

  const [currentSlide, setCurrentSlide] = useState(0);

  // ================= FEATURED PRODUCTS STATE =================
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const slide = heroSlides[currentSlide];

  // ================= HERO SLIDER =================
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((previous) =>
        previous === heroSlides.length - 1 ? 0 : previous + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // ================= LOAD REAL PRODUCTS =================
  useEffect(() => {
    const loadFeaturedProducts = async () => {
      try {
        setProductsLoading(true);
        setProductsError("");

        const data = await getProducts();

        /*
         * Shop page already receives the backend product array
         * directly, so we keep the same structure here.
         *
         * Latest products are shown first and only 4 products
         * are displayed on the Home page.
         */
        const latestProducts = [...data]
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0) -
              new Date(a.createdAt || 0)
          )
          .slice(0, 4);

        setFeaturedProducts(latestProducts);
      } catch (error) {
        console.error(
          "Failed to load featured products:",
          error
        );

        setProductsError(
          "Unable to load featured products."
        );
      } finally {
        setProductsLoading(false);
      }
    };

    loadFeaturedProducts();
  }, []);

  // ================= HERO CONTROLS =================
  const nextSlide = () => {
    setCurrentSlide((previous) =>
      previous === heroSlides.length - 1 ? 0 : previous + 1
    );
  };

  const previousSlide = () => {
    setCurrentSlide((previous) =>
      previous === 0 ? heroSlides.length - 1 : previous - 1
    );
  };

  // ================= ADD TO CART =================
  const handleAddToCart = (product) => {
    if (!product.stock || product.stock <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    }

    addToCart(product);

    toast.success(`${product.name} added to cart`);
  };

  // ================= DISCOUNT =================
  const getDiscountPercentage = (product) => {
    if (
      !product.discountedPrice ||
      product.discountedPrice >= product.price ||
      !product.price
    ) {
      return 0;
    }

    return Math.round(
      ((product.price - product.discountedPrice) /
        product.price) *
        100
    );
  };

  return (
    <main className="home-page">
      {/* ================= HERO ================= */}
      <section className="hero-section">
        <div className="container hero-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              className="hero-content"
              initial={{ opacity: 0, x: -35 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.45 }}
            >
              <div className="hero-badge">
                <Sparkles size={15} />
                <span>{slide.badge}</span>
              </div>

              <h1 className="hero-title">{slide.title}</h1>

              <p className="hero-description">
                {slide.description}
              </p>

              <div className="hero-actions">
                <Link
                  to="/shop"
                  className="hero-primary-button"
                >
                  Start Shopping
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/shop"
                  className="hero-secondary-button"
                >
                  Explore Products
                </Link>
              </div>

              <div className="hero-trust-row">
                <div>
                  <CheckCircle2 size={17} />
                  <span>Quality Products</span>
                </div>

                <div>
                  <CheckCircle2 size={17} />
                  <span>Trusted Stores</span>
                </div>

                <div>
                  <CheckCircle2 size={17} />
                  <span>Easy Checkout</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="hero-visual">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                className="hero-image-card"
                initial={{
                  opacity: 0,
                  scale: 0.96,
                  x: 30,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.96,
                  x: 20,
                }}
                transition={{ duration: 0.45 }}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                />

                <div className="hero-floating-card">
                  <div className="hero-floating-icon">
                    <CheckCircle2 size={22} />
                  </div>

                  <div>
                    <strong>Fresh & Quality</strong>
                    <span>
                      Trusted grocery products
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hero-controls">
            <button
              type="button"
              className="hero-control-button"
              onClick={previousSlide}
              aria-label="Previous slide"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="hero-dots">
              {heroSlides.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`hero-dot ${
                    currentSlide === index
                      ? "hero-dot-active"
                      : ""
                  }`}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${
                    index + 1
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              className="hero-control-button"
              onClick={nextSlide}
              aria-label="Next slide"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </section>

      {/* ================= QUICK BENEFITS ================= */}
      <section className="home-benefits-strip">
        <div className="container home-benefits-grid">
          <div className="home-benefit-mini">
            <ShoppingBasket size={22} />

            <div>
              <strong>Wide Selection</strong>
              <span>
                Everyday grocery essentials
              </span>
            </div>
          </div>

          <div className="home-benefit-mini">
            <Leaf size={22} />

            <div>
              <strong>Fresh Products</strong>
              <span>Quality you can trust</span>
            </div>
          </div>

          <div className="home-benefit-mini">
            <Truck size={22} />

            <div>
              <strong>Easy Delivery</strong>
              <span>
                Delivered to your doorstep
              </span>
            </div>
          </div>

          <div className="home-benefit-mini">
            <ShieldCheck size={22} />

            <div>
              <strong>Secure Checkout</strong>
              <span>
                Simple & reliable payments
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED PRODUCTS ================= */}
      <section className="section featured-products-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">
                Popular picks
              </span>

              <h2 className="section-title">
                Fresh Picks for You
              </h2>

              <p className="section-description">
                Discover popular grocery products from
                trusted local stores.
              </p>
            </div>

            <Link
              to="/shop"
              className="section-view-all"
            >
              View all products
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* ================= PRODUCT STATES ================= */}

          {productsLoading && (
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

          {!productsLoading && productsError && (
            <div className="shop-empty-state">
              <div className="shop-empty-icon">
                ⚠️
              </div>

              <h3>Unable to load products</h3>

              <p>{productsError}</p>
            </div>
          )}

          {!productsLoading &&
            !productsError &&
            featuredProducts.length === 0 && (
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

          {/* ================= REAL PRODUCT GRID ================= */}
          {!productsLoading &&
            !productsError &&
            featuredProducts.length > 0 && (
              <div className="featured-products-grid">
                {featuredProducts.map((product) => {
                  const discount =
                    getDiscountPercentage(product);

                  const hasDiscount = discount > 0;

                  const isInStock =
                    product.stock > 0;

                  return (
                    <article
                      className="product-card"
                      key={product._id}
                    >
                      {/* Product Image */}
                      <div className="product-image-wrapper">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="product-image"
                          />
                        ) : (
                          <div className="product-card-image-placeholder">
                            🛒
                          </div>
                        )}

                        {hasDiscount && (
                          <span className="product-discount">
                            {discount}% OFF
                          </span>
                        )}

                        <span
                          className="product-stock-badge"
                        >
                          <CheckCircle2 size={13} />

                          {isInStock
                            ? "In Stock"
                            : "Out of Stock"}
                        </span>
                      </div>

                      {/* Product Information */}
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

                        {/* Price */}
                        <div className="product-price">
                          {hasDiscount ? (
                            <>
                              <span className="product-current-price">
                                ৳
                                {
                                  product.discountedPrice
                                }
                              </span>

                              <span className="product-old-price">
                                ৳{product.price}
                              </span>
                            </>
                          ) : (
                            <span className="product-current-price">
                              ৳{product.price}
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="product-actions">
                          <Link
                            to={`/shop/${product._id}`}
                            className="product-details-button"
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            className="product-cart-button"
                            disabled={!isInStock}
                            onClick={() =>
                              handleAddToCart(product)
                            }
                          >
                            <ShoppingCart size={17} />

                            {isInStock
                              ? "Add to Cart"
                              : "Out of Stock"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
        </div>
      </section>

      {/* ================= SPECIAL OFFERS ================= */}
      <section className="section special-offers-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">
                Limited time deals
              </span>

              <h2 className="section-title">
                Special Offers
              </h2>

              <p className="section-description">
                Save more on your everyday essentials
                with our latest deals.
              </p>
            </div>

            <Link
              to="/shop"
              className="section-view-all"
            >
              Shop deals
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="special-offers-grid">
            <article className="offer-card">
              <div className="offer-card-content">
                <span className="offer-badge">
                  SAVE 20%
                </span>

                <span className="offer-category">
                  Fresh Produce
                </span>

                <h3 className="offer-title">
                  Fresh Vegetables Bundle
                </h3>

                <p className="offer-description">
                  Get a selection of fresh seasonal
                  vegetables for your everyday meals.
                </p>

                <div className="offer-price">
                  <span className="offer-current-price">
                    ৳320
                  </span>

                  <span className="offer-old-price">
                    ৳400
                  </span>
                </div>

                <Link
                  to="/shop"
                  className="offer-button"
                >
                  Shop Offer
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="offer-visual">
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=90"
                  alt="Fresh vegetables"
                />
              </div>
            </article>

            <article className="offer-card">
              <div className="offer-card-content">
                <span className="offer-badge">
                  SAVE 15%
                </span>

                <span className="offer-category">
                  Dairy Essentials
                </span>

                <h3 className="offer-title">
                  Everyday Dairy Pack
                </h3>

                <p className="offer-description">
                  Stock up on fresh dairy essentials at
                  a special discounted price.
                </p>

                <div className="offer-price">
                  <span className="offer-current-price">
                    ৳510
                  </span>

                  <span className="offer-old-price">
                    ৳600
                  </span>
                </div>

                <Link
                  to="/shop"
                  className="offer-button"
                >
                  Shop Offer
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="offer-visual">
                <img
                  src="https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=90"
                  alt="Fresh dairy products"
                />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE ================= */}
      <section className="section why-choose-section">
        <div className="container">
          <div className="section-header centered-section-header">
            <span className="section-eyebrow">
              Why GreenBasket
            </span>

            <h2 className="section-title">
              Grocery Shopping Made Better
            </h2>

            <p className="section-description">
              Everything you need for a simple, reliable,
              and convenient grocery shopping experience.
            </p>
          </div>

          <div className="benefits-grid">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <article
                  className="benefit-card"
                  key={benefit.title}
                >
                  <div className="benefit-icon">
                    <Icon size={24} />
                  </div>

                  <h3 className="benefit-title">
                    {benefit.title}
                  </h3>

                  <p className="benefit-description">
                    {benefit.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">
                Explore categories
              </span>

              <h2 className="section-title">
                Shop by Category
              </h2>

              <p className="section-description">
                Find your everyday essentials quickly
                from popular grocery categories.
              </p>
            </div>

            <Link
              to="/shop"
              className="section-view-all"
            >
              Browse shop
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((category) => (
              <Link
                to="/shop"
                className="category-card"
                key={category.name}
              >
                <div className="category-icon">
                  {category.icon}
                </div>

                <div>
                  <h3 className="category-title">
                    {category.name}
                  </h3>

                  <p className="category-count">
                    {category.subtitle}
                  </p>
                </div>

                <ArrowRight
                  className="category-arrow"
                  size={18}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="section how-it-works-section">
        <div className="container">
          <div className="section-header centered-section-header">
            <span className="section-eyebrow">
              Simple & convenient
            </span>

            <h2 className="section-title">
              How GreenBasket Works
            </h2>

            <p className="section-description">
              Get your everyday groceries in just a few
              simple steps.
            </p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon">🛒</div>

              <h3 className="step-title">Browse</h3>

              <p className="step-description">
                Explore fresh groceries from trusted local
                stores and find the products you need.
              </p>
            </article>

            <article className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon">📦</div>

              <h3 className="step-title">Order</h3>

              <p className="step-description">
                Add your favorite products to the cart and
                complete checkout with ease.
              </p>
            </article>

            <article className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon">🚚</div>

              <h3 className="step-title">Delivered</h3>

              <p className="step-description">
                Sit back and receive your groceries
                conveniently at your doorstep.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="section final-cta-section">
        <div className="container">
          <div className="final-cta-card">
            <div className="final-cta-content">
              <span className="section-eyebrow">
                Fresh groceries are waiting
              </span>

              <h2 className="final-cta-title">
                Ready to Fill Your Basket?
              </h2>

              <p className="final-cta-description">
                Discover fresh products from trusted
                stores and enjoy a simple, convenient
                grocery shopping experience with
                GreenBasket.
              </p>

              <Link
                to="/shop"
                className="final-cta-button"
              >
                Start Shopping
                <ArrowRight size={18} />
              </Link>
            </div>

            <div
              className="final-cta-visual"
              aria-hidden="true"
            >
              <div className="cta-basket-circle">
                <ShoppingBasket size={64} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;