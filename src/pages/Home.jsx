import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const heroSlides = [
  {
    id: 1,
    badge: "Fresh groceries, simply delivered",
    title: "Fresh Groceries, Delivered to Your Door",
    description:
      "Shop fresh vegetables, fruits, dairy, and everyday essentials from trusted local stores.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 2,
    badge: "Quality you can trust",
    title: "Better Ingredients, Better Everyday Living",
    description:
      "Discover quality grocery products at affordable prices and make every meal a little better.",
    image:
      "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 3,
    badge: "Fast delivery, made simple",
    title: "Your Daily Essentials, Right on Time",
    description:
      "Order your everyday groceries online and enjoy a convenient delivery experience.",
    image:
      "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=900&q=85",
  },
];

function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slide = heroSlides[currentSlide];

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide((previous) =>
        previous === heroSlides.length - 1 ? 0 : previous + 1
      );
    }, 5000);

    return () => clearInterval(slideInterval);
  }, []);

  const goToNextSlide = () => {
    setCurrentSlide((previous) =>
      previous === heroSlides.length - 1 ? 0 : previous + 1
    );
  };

  const goToPreviousSlide = () => {
    setCurrentSlide((previous) =>
      previous === 0 ? heroSlides.length - 1 : previous - 1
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
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.45 }}
            >
              <span className="hero-badge">{slide.badge}</span>

              <h1 className="hero-title">{slide.title}</h1>

              <p className="hero-description">{slide.description}</p>

              <div className="hero-actions">
                <Link to="/shop" className="hero-primary-button">
                  Shop Now
                </Link>

                <Link to="/shop" className="hero-secondary-button">
                  Explore Stores
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="hero-visual">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                className="hero-image-card"
                initial={{ opacity: 0, scale: 0.96, x: 30 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.96, x: 20 }}
                transition={{ duration: 0.45 }}
              >
                <img src={slide.image} alt={slide.title} />

                <div className="hero-floating-card">
                  <span className="hero-floating-icon">✓</span>

                  <div>
                    <strong>Fresh & Quality</strong>
                    <span>Trusted grocery products</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hero-controls">
            <button
              type="button"
              className="hero-control-button"
              onClick={goToPreviousSlide}
              aria-label="Previous slide"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="hero-dots">
              {heroSlides.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`hero-dot ${
                    currentSlide === index ? "hero-dot-active" : ""
                  }`}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              className="hero-control-button"
              onClick={goToNextSlide}
              aria-label="Next slide"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* ================= FEATURED PRODUCTS ================= */}
      <section className="section featured-products-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Popular picks</span>

            <h2 className="section-title">Fresh Picks for You</h2>

            <p className="section-description">
              Discover some of the most popular grocery products from trusted
              local stores.
            </p>
          </div>

          <div className="featured-products-grid">
            {/* ================= PRODUCT 1 ================= */}
            <article className="product-card">
              <div className="product-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=700&q=85"
                  alt="Fresh organic vegetables"
                  className="product-image"
                />

                <span className="product-discount">10% OFF</span>
              </div>

              <div className="product-card-content">
                <span className="product-category">Vegetables</span>

                <h3 className="product-name">
                  Fresh Organic Vegetables
                </h3>

                <p className="product-store">Green Valley Grocery</p>

                <div className="product-rating">
                  <span className="rating-stars">★★★★★</span>
                  <span className="rating-value">4.8</span>
                  <span className="rating-count">(124)</span>
                </div>

                <div className="product-meta">
                  <span>1 kg</span>
                  <span>•</span>
                  <span>In Stock</span>
                </div>

                <div className="product-card-bottom">
                  <div className="product-price">
                    <span className="product-current-price">৳180</span>
                    <span className="product-old-price">৳200</span>
                  </div>

                  <button
                    type="button"
                    className="product-details-button"
                  >
                    View Details
                  </button>
                </div>

                <button
                  type="button"
                  className="product-cart-button product-cart-full"
                >
                  Add to Cart
                </button>
              </div>
            </article>

            {/* ================= PRODUCT 2 ================= */}
            <article className="product-card">
              <div className="product-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=700&q=85"
                  alt="Fresh apples"
                  className="product-image"
                />

                <span className="product-discount">15% OFF</span>
              </div>

              <div className="product-card-content">
                <span className="product-category">Fruits</span>

                <h3 className="product-name">
                  Premium Red Apples
                </h3>

                <p className="product-store">Fresh Mart</p>

                <div className="product-rating">
                  <span className="rating-stars">★★★★★</span>
                  <span className="rating-value">4.7</span>
                  <span className="rating-count">(98)</span>
                </div>

                <div className="product-meta">
                  <span>1 kg</span>
                  <span>•</span>
                  <span>In Stock</span>
                </div>

                <div className="product-card-bottom">
                  <div className="product-price">
                    <span className="product-current-price">৳340</span>
                    <span className="product-old-price">৳400</span>
                  </div>

                  <button
                    type="button"
                    className="product-details-button"
                  >
                    View Details
                  </button>
                </div>

                <button
                  type="button"
                  className="product-cart-button product-cart-full"
                >
                  Add to Cart
                </button>
              </div>
            </article>

            {/* ================= PRODUCT 3 ================= */}
            <article className="product-card">
              <div className="product-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=700&q=85"
                  alt="Fresh milk"
                  className="product-image"
                />

                <span className="product-discount">8% OFF</span>
              </div>

              <div className="product-card-content">
                <span className="product-category">Dairy</span>

                <h3 className="product-name">
                  Fresh Full Cream Milk
                </h3>

                <p className="product-store">Daily Needs Store</p>

                <div className="product-rating">
                  <span className="rating-stars">★★★★★</span>
                  <span className="rating-value">4.9</span>
                  <span className="rating-count">(156)</span>
                </div>

                <div className="product-meta">
                  <span>1 litre</span>
                  <span>•</span>
                  <span>In Stock</span>
                </div>

                <div className="product-card-bottom">
                  <div className="product-price">
                    <span className="product-current-price">৳92</span>
                    <span className="product-old-price">৳100</span>
                  </div>

                  <button
                    type="button"
                    className="product-details-button"
                  >
                    View Details
                  </button>
                </div>

                <button
                  type="button"
                  className="product-cart-button product-cart-full"
                >
                  Add to Cart
                </button>
              </div>
            </article>

            {/* ================= PRODUCT 4 ================= */}
            <article className="product-card">
              <div className="product-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=700&q=85"
                  alt="Fresh chicken"
                  className="product-image"
                />

                <span className="product-discount">12% OFF</span>
              </div>

              <div className="product-card-content">
                <span className="product-category">Meat</span>

                <h3 className="product-name">
                  Fresh Chicken Breast
                </h3>

                <p className="product-store">Daily Fresh Market</p>

                <div className="product-rating">
                  <span className="rating-stars">★★★★★</span>
                  <span className="rating-value">4.8</span>
                  <span className="rating-count">(87)</span>
                </div>

                <div className="product-meta">
                  <span>500 g</span>
                  <span>•</span>
                  <span>In Stock</span>
                </div>

                <div className="product-card-bottom">
                  <div className="product-price">
                    <span className="product-current-price">৳285</span>
                    <span className="product-old-price">৳325</span>
                  </div>

                  <button
                    type="button"
                    className="product-details-button"
                  >
                    View Details
                  </button>
                </div>

                <button
                  type="button"
                  className="product-cart-button product-cart-full"
                >
                  Add to Cart
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>
      {/* ================= SPECIAL OFFERS ================= */}
<section className="section special-offers-section">
  <div className="container">
    <div className="section-header">
      <span className="section-eyebrow">Limited time deals</span>

      <h2 className="section-title">Special Offers</h2>

      <p className="section-description">
        Save more on your everyday essentials with our latest grocery deals.
      </p>
    </div>

    <div className="special-offers-grid">
      <article className="offer-card">
        <div className="offer-card-content">
          <span className="offer-badge">SAVE 20%</span>

          <span className="offer-category">Fresh Produce</span>

          <h3 className="offer-title">
            Fresh Vegetables Bundle
          </h3>

          <p className="offer-description">
            Get a selection of fresh seasonal vegetables for your everyday
            meals.
          </p>

          <div className="offer-price">
            <span className="offer-current-price">৳320</span>
            <span className="offer-old-price">৳400</span>
          </div>

          <Link to="/shop" className="offer-button">
            Shop Offer
          </Link>
        </div>

        <div className="offer-visual">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85"
            alt="Fresh vegetables"
          />
        </div>
      </article>

      <article className="offer-card">
        <div className="offer-card-content">
          <span className="offer-badge">SAVE 15%</span>

          <span className="offer-category">Dairy Essentials</span>

          <h3 className="offer-title">
            Everyday Dairy Pack
          </h3>

          <p className="offer-description">
            Stock up on fresh dairy essentials at a special discounted price.
          </p>

          <div className="offer-price">
            <span className="offer-current-price">৳510</span>
            <span className="offer-old-price">৳600</span>
          </div>

          <Link to="/shop" className="offer-button">
            Shop Offer
          </Link>
        </div>

        <div className="offer-visual">
          <img
            src="https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=700&q=85"
            alt="Fresh dairy products"
          />
        </div>
      </article>
    </div>
  </div>
</section>
{/* ================= WHY CHOOSE GREENBASKET ================= */}
<section className="section why-choose-section">
  <div className="container">
    <div className="section-header why-choose-header">
      <span className="section-eyebrow">Why GreenBasket</span>

      <h2 className="section-title">
        Grocery Shopping Made Better
      </h2>

      <p className="section-description">
        Everything you need for a simple, reliable, and convenient grocery
        shopping experience.
      </p>
    </div>

    <div className="benefits-grid">
      <article className="benefit-card">
        <div className="benefit-icon">
          🥬
        </div>

        <h3 className="benefit-title">
          Fresh & Quality
        </h3>

        <p className="benefit-description">
          We connect you with trusted stores offering fresh and quality
          grocery products.
        </p>
      </article>

      <article className="benefit-card">
        <div className="benefit-icon">
          💰
        </div>

        <h3 className="benefit-title">
          Affordable Prices
        </h3>

        <p className="benefit-description">
          Find everyday essentials at competitive prices and enjoy great
          value on your grocery shopping.
        </p>
      </article>

      <article className="benefit-card">
        <div className="benefit-icon">
          🚚
        </div>

        <h3 className="benefit-title">
          Fast Delivery
        </h3>

        <p className="benefit-description">
          Get your groceries delivered conveniently to your doorstep without
          unnecessary delays.
        </p>
      </article>

      <article className="benefit-card">
        <div className="benefit-icon">
          🔒
        </div>

        <h3 className="benefit-title">
          Secure Payment
        </h3>

        <p className="benefit-description">
          Enjoy a secure checkout experience designed to keep your payment
          information protected.
        </p>
      </article>
    </div>
  </div>
</section>
{/* ================= SHOP BY CATEGORY ================= */}
<section className="section categories-section">
  <div className="container">
    <div className="section-header">
      <span className="section-eyebrow">Explore categories</span>

      <h2 className="section-title">
        Shop by Category
      </h2>

      <p className="section-description">
        Find your everyday essentials quickly from our popular grocery
        categories.
      </p>
    </div>

    <div className="categories-grid">
      <Link to="/shop" className="category-card">
        <div className="category-icon">🥦</div>
        <h3 className="category-title">Vegetables</h3>
        <p className="category-count">Fresh & healthy</p>
      </Link>

      <Link to="/shop" className="category-card">
        <div className="category-icon">🍎</div>
        <h3 className="category-title">Fruits</h3>
        <p className="category-count">Fresh & seasonal</p>
      </Link>

      <Link to="/shop" className="category-card">
        <div className="category-icon">🥛</div>
        <h3 className="category-title">Dairy</h3>
        <p className="category-count">Daily essentials</p>
      </Link>

      <Link to="/shop" className="category-card">
        <div className="category-icon">🍗</div>
        <h3 className="category-title">Meat</h3>
        <p className="category-count">Fresh & quality</p>
      </Link>

      <Link to="/shop" className="category-card">
        <div className="category-icon">🍞</div>
        <h3 className="category-title">Bakery</h3>
        <p className="category-count">Freshly baked</p>
      </Link>

      <Link to="/shop" className="category-card">
        <div className="category-icon">🥫</div>
        <h3 className="category-title">Pantry</h3>
        <p className="category-count">Kitchen essentials</p>
      </Link>
    </div>
  </div>
</section>
{/* ================= HOW GREENBASKET WORKS ================= */}
<section className="section how-it-works-section">
  <div className="container">
    <div className="section-header how-it-works-header">
      <span className="section-eyebrow">Simple & convenient</span>

      <h2 className="section-title">
        How GreenBasket Works
      </h2>

      <p className="section-description">
        Get your everyday groceries in just a few simple steps.
      </p>
    </div>

    <div className="steps-grid">
      <article className="step-card">
        <div className="step-number">01</div>

        <div className="step-icon">
          🛒
        </div>

        <h3 className="step-title">
          Browse
        </h3>

        <p className="step-description">
          Explore fresh groceries from trusted local stores and find the
          products you need.
        </p>
      </article>

      <article className="step-card">
        <div className="step-number">02</div>

        <div className="step-icon">
          📦
        </div>

        <h3 className="step-title">
          Order
        </h3>

        <p className="step-description">
          Add your favorite products to the cart and complete your checkout
          with ease.
        </p>
      </article>

      <article className="step-card">
        <div className="step-number">03</div>

        <div className="step-icon">
          🚚
        </div>

        <h3 className="step-title">
          Delivered
        </h3>

        <p className="step-description">
          Sit back and receive your groceries conveniently at your doorstep.
        </p>
      </article>
    </div>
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
          Discover fresh products from trusted stores and enjoy a simple,
          convenient grocery shopping experience with GreenBasket.
        </p>

        <Link to="/shop" className="final-cta-button">
          Start Shopping
        </Link>
      </div>

      <div className="final-cta-visual" aria-hidden="true">
        🛒
      </div>
    </div>
  </div>
</section>
  </div>
</section>
    </main>
  );
}

export default Home;