
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useWishlist } from "../hooks/useWishlist";
import { useCart } from "../hooks/useCart";

function Wishlist() {
  const {
    wishlist,
    removeFromWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  const handleRemove = (product) => {
    removeFromWishlist(product._id);

    toast.info(
      `${product.name} removed from wishlist`
    );
  };

  const handleAddToCart = (product) => {
    addToCart(product);

    toast.success(
      `${product.name} added to cart`
    );
  };

  if (wishlist.length === 0) {
    return (
      <main className="container">
        <section className="wishlist-empty">
          <div className="wishlist-empty-icon">
            <Heart size={38} />
          </div>

          <h1>Your Wishlist is Empty</h1>

          <p>
            Save your favorite grocery products here
            and come back to them anytime.
          </p>

          <Link
            to="/shop"
            className="wishlist-shop-button"
          >
            Explore Shop
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="container wishlist-page">
      <section className="wishlist-header">
        <div>
          <span className="wishlist-eyebrow">
            Your Favorites
          </span>

          <h1>My Wishlist</h1>

          <p>
            {wishlist.length}{" "}
            {wishlist.length === 1
              ? "product"
              : "products"}{" "}
            saved for later.
          </p>
        </div>

        <div className="wishlist-header-icon">
          <Heart
            size={28}
            fill="currentColor"
          />
        </div>
      </section>

      <section className="wishlist-grid">
        {wishlist.map((product) => {
          const isOutOfStock =
            Number(product.stock) <= 0;

          return (
            <article
              key={product._id}
              className="wishlist-card"
            >
              <div className="wishlist-image-wrapper">
                <img
                  src={product.image}
                  alt={product.name}
                  className="wishlist-image"
                />

                {product.discount > 0 && (
                  <span className="wishlist-discount">
                    {product.discount}% OFF
                  </span>
                )}
              </div>

              <div className="wishlist-card-content">
                <span className="wishlist-category">
                  {product.category}
                </span>

                <h2>{product.name}</h2>

                <p className="wishlist-store">
                  {product.storeName ||
                    "GreenBasket Store"}
                </p>

                <div className="wishlist-price">
                  <strong>
                    ৳
                    {product.discountedPrice ??
                      product.price}
                  </strong>

                  {product.discountedPrice &&
                    Number(
                      product.discountedPrice
                    ) <
                      Number(product.price) && (
                      <span>
                        ৳{product.price}
                      </span>
                    )}
                </div>

                <div className="wishlist-card-actions">
                  <button
                    type="button"
                    className="wishlist-cart-button"
                    onClick={() =>
                      handleAddToCart(product)
                    }
                    disabled={isOutOfStock}
                  >
                    <ShoppingCart size={17} />

                    {isOutOfStock
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </button>

                  <button
                    type="button"
                    className="wishlist-remove-button"
                    onClick={() =>
                      handleRemove(product)
                    }
                    aria-label={`Remove ${product.name} from wishlist`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default Wishlist;
