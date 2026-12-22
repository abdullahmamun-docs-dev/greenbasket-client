import { useEffect, useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
    useParams,
} from "react-router-dom";
import { ArrowLeft, ShoppingCart, Store, Package } from "lucide-react";
import { getProductById } from "../services/productService-temp";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { toast } from "sonner";

function ProductDetails() {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { user } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getProductById(id);

                setProduct(data);
            } catch (error) {
                console.error("Failed to load product:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load product details."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="product-details-page">
                <div className="container product-details-loading">
                    <div className="product-details-loader" />
                    <p>Loading product details...</p>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="product-details-page">
                <div className="container product-details-error">
                    <div className="product-details-error-icon">!</div>

                    <h1>Product Not Found</h1>

                    <p>
                        {error || "This product could not be found."}
                    </p>

                    <Link to="/shop" className="product-back-button">
                        <ArrowLeft size={18} />
                        Back to Shop
                    </Link>
                </div>
            </div>
        );
    }

    const hasDiscount =
        product.discountedPrice &&
        product.discountedPrice < product.price;

    const discountPercentage = hasDiscount
        ? Math.round(
            ((product.price - product.discountedPrice) /
                product.price) *
            100
        )
        : 0;

    return (
        <div className="product-details-page">
            <div className="container">
                <Link to="/shop" className="product-back-link">
                    <ArrowLeft size={18} />
                    Back to Shop
                </Link>

                <div className="product-details-card">
                    <div className="product-details-image-section">
                        {product.image ? (
                            <img
                                src={product.image}
                                alt={product.name}
                                className="product-details-image"
                            />
                        ) : (
                            <div className="product-details-image-placeholder">
                                🛒
                            </div>
                        )}

                        {hasDiscount && (
                            <span className="product-details-discount">
                                {discountPercentage}% OFF
                            </span>
                        )}
                    </div>

                    <div className="product-details-content">
                        <span className="product-details-category">
                            {product.category}
                        </span>

                        <h1 className="product-details-title">
                            {product.name}
                        </h1>

                        <div className="product-details-store">
                            <Store size={18} />
                            <span>
                                {product.storeName || "GreenBasket Store"}
                            </span>
                        </div>

                        <div className="product-details-price">
                            {hasDiscount ? (
                                <>
                                    <span className="product-details-current-price">
                                        ৳{product.discountedPrice}
                                    </span>

                                    <span className="product-details-original-price">
                                        ৳{product.price}
                                    </span>
                                </>
                            ) : (
                                <span className="product-details-current-price">
                                    ৳{product.price}
                                </span>
                            )}

                            <span className="product-details-unit">
                                / {product.unit || "unit"}
                            </span>
                        </div>

                        <div className="product-details-info">
                            <div className="product-info-item">
                                <Package size={19} />

                                <div>
                                    <span>Unit</span>
                                    <strong>
                                        {product.unit || "Not specified"}
                                    </strong>
                                </div>
                            </div>

                            <div className="product-info-item">
                                <div
                                    className={`product-stock-dot ${product.stock > 0
                                        ? "in-stock"
                                        : "out-stock"
                                        }`}
                                />

                                <div>
                                    <span>Availability</span>

                                    <strong>
                                        {product.stock > 0
                                            ? `${product.stock} available`
                                            : "Out of stock"}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        <div className="product-details-description">
                            <h2>About this product</h2>

                            <p>
                                {product.description ||
                                    "Fresh and quality grocery product carefully selected for your everyday needs."}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="product-details-cart-button"
                            disabled={!product.stock || product.stock <= 0}
                            onClick={() => {
                                if (!user) {
                                    toast.error(
                                        "Please login to add products to your cart."
                                    );

                                    navigate("/login", {
                                        state: {
                                            from: location,
                                        },
                                    });

                                    return;
                                }

                                addToCart(product);

                                toast.success(
                                    `${product.name} added to cart`
                                );
                            }}
                        >
                            <ShoppingCart size={19} />

                            {product.stock > 0
                                ? "Add to Cart"
                                : "Out of Stock"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;