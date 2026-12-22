import { useEffect, useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
    useParams,
} from "react-router-dom";
import {
    ArrowLeft,
    ShoppingCart,
    Store,
    Package,
    Star,
} from "lucide-react";
import { getProductById } from "../services/productService-temp";
import {
    getProductReviews,
    checkReviewEligibility,
    createReview,
} from "../services/reviewService";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { toast } from "sonner";

import { getAvatarUrl } from "../utils/avatar";

function ProductDetails() {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { user } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =====================================================
    // REVIEW STATES
    // =====================================================

    const [reviews, setReviews] = useState([]);

    const [reviewSummary, setReviewSummary] = useState({
        averageRating: 0,
        reviewCount: 0,
    });

    const [reviewEligibility, setReviewEligibility] =
        useState(null);

    const [reviewLoading, setReviewLoading] =
        useState(true);

    const [reviewSubmitting, setReviewSubmitting] =
        useState(false);

    const [rating, setRating] = useState(5);

    const [comment, setComment] = useState("");

    // =====================================================
    // LOAD PRODUCT
    // =====================================================

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getProductById(id);

                setProduct(data);
            } catch (error) {
                console.error(
                    "Failed to load product:",
                    error
                );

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

    // =====================================================
    // LOAD REVIEWS
    // =====================================================

    useEffect(() => {
        const loadReviews = async () => {
            try {
                setReviewLoading(true);

                const data =
                    await getProductReviews(id);

                setReviews(data.reviews || []);

                setReviewSummary(
                    data.summary || {
                        averageRating: 0,
                        reviewCount: 0,
                    }
                );

                if (user) {
                    const token =
                        localStorage.getItem("greenbasket-token");

                    if (token) {
                        const eligibility =
                            await checkReviewEligibility(
                                id,
                                token
                            );

                        setReviewEligibility(
                            eligibility
                        );
                    } else {
                        setReviewEligibility(null);
                    }
                } else {
                    setReviewEligibility(null);
                }
            } catch (error) {
                console.error(
                    "Failed to load reviews:",
                    error
                );
            } finally {
                setReviewLoading(false);
            }
        };

        loadReviews();
    }, [id, user]);

    // =====================================================
    // SUBMIT REVIEW
    // =====================================================

    const handleSubmitReview = async (event) => {
        event.preventDefault();

        if (!user) {
            toast.error(
                "Please login to submit a review."
            );

            navigate("/login", {
                state: {
                    from: location,
                },
            });

            return;
        }

        if (!comment.trim()) {
            toast.error(
                "Please write a review comment."
            );

            return;
        }

        if (comment.trim().length > 500) {
            toast.error(
                "Review cannot exceed 500 characters."
            );

            return;
        }

        const token =
            localStorage.getItem("greenbasket-token");

        if (!token) {
            toast.error(
                "Authentication token not found."
            );

            return;
        }

        try {
            setReviewSubmitting(true);

            const data = await createReview(
                {
                    productId: id,
                    rating,
                    comment: comment.trim(),
                },
                token
            );

            setReviews((previousReviews) => [
                data.review,
                ...previousReviews,
            ]);

            setReviewSummary((previousSummary) => {
                const oldCount =
                    previousSummary.reviewCount || 0;

                const oldAverage =
                    previousSummary.averageRating || 0;

                const newCount =
                    oldCount + 1;

                const newAverage =
                    (
                        (oldAverage * oldCount +
                            rating) /
                        newCount
                    ).toFixed(1);

                return {
                    averageRating:
                        Number(newAverage),
                    reviewCount: newCount,
                };
            });

            setReviewEligibility({
                eligible: false,
                hasReviewed: true,
                reason:
                    "You have already reviewed this product",
            });

            setComment("");
            setRating(5);

            toast.success(
                "Review submitted successfully!"
            );
        } catch (error) {
            console.error(
                "Failed to submit review:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Failed to submit review."
            );
        } finally {
            setReviewSubmitting(false);
        }
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="product-details-page">
                <div className="container product-details-loading">
                    <div className="product-details-loader" />

                    <p>
                        Loading product details...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error || !product) {
        return (
            <div className="product-details-page">
                <div className="container product-details-error">
                    <div className="product-details-error-icon">
                        !
                    </div>

                    <h1>
                        Product Not Found
                    </h1>

                    <p>
                        {error ||
                            "This product could not be found."}
                    </p>

                    <Link
                        to="/shop"
                        className="product-back-button"
                    >
                        <ArrowLeft size={18} />
                        Back to Shop
                    </Link>
                </div>
            </div>
        );
    }

    // =====================================================
    // PRODUCT CALCULATIONS
    // =====================================================

    const hasDiscount =
        product.discountedPrice &&
        product.discountedPrice <
        product.price;

    const discountPercentage = hasDiscount
        ? Math.round(
            ((product.price -
                product.discountedPrice) /
                product.price) *
            100
        )
        : 0;

    // =====================================================
    // RATING STARS
    // =====================================================

    const renderStars = (
        value,
        interactive = false
    ) => {
        return (
            <div className="product-rating-stars">
                {[1, 2, 3, 4, 5].map(
                    (star) => (
                        <button
                            key={star}
                            type={
                                interactive
                                    ? "button"
                                    : undefined
                            }
                            className={`rating-star ${star <= value
                                    ? "active"
                                    : ""
                                } ${interactive
                                    ? "interactive"
                                    : ""
                                }`}
                            onClick={
                                interactive
                                    ? () =>
                                        setRating(
                                            star
                                        )
                                    : undefined
                            }
                            aria-label={`Rate ${star} stars`}
                        >
                            <Star
                                size={20}
                                fill={
                                    star <= value
                                        ? "currentColor"
                                        : "none"
                                }
                            />
                        </button>
                    )
                )}
            </div>
        );
    };

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="product-details-page">
            <div className="container">
                {/* BACK TO SHOP */}

                <Link
                    to="/shop"
                    className="product-back-link"
                >
                    <ArrowLeft size={18} />
                    Back to Shop
                </Link>

                {/* PRODUCT DETAILS */}

                <div className="product-details-card">
                    {/* IMAGE */}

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

                    {/* PRODUCT CONTENT */}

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
                                {product.storeName ||
                                    "GreenBasket Store"}
                            </span>
                        </div>

                        {/* RATING SUMMARY */}

                        <div className="product-rating-summary">
                            {renderStars(
                                Math.round(
                                    reviewSummary.averageRating
                                )
                            )}

                            <span className="rating-average">
                                {reviewSummary.averageRating
                                    ? reviewSummary.averageRating.toFixed(
                                        1
                                    )
                                    : "No rating"}
                            </span>

                            <span className="rating-count">
                                (
                                {
                                    reviewSummary.reviewCount
                                }{" "}
                                reviews)
                            </span>
                        </div>

                        {/* PRICE */}

                        <div className="product-details-price">
                            {hasDiscount ? (
                                <>
                                    <span className="product-details-current-price">
                                        ৳
                                        {
                                            product.discountedPrice
                                        }
                                    </span>

                                    <span className="product-details-original-price">
                                        ৳
                                        {product.price}
                                    </span>
                                </>
                            ) : (
                                <span className="product-details-current-price">
                                    ৳
                                    {product.price}
                                </span>
                            )}

                            <span className="product-details-unit">
                                /{" "}
                                {product.unit ||
                                    "unit"}
                            </span>
                        </div>

                        {/* PRODUCT INFO */}

                        <div className="product-details-info">
                            <div className="product-info-item">
                                <Package size={19} />

                                <div>
                                    <span>
                                        Unit
                                    </span>

                                    <strong>
                                        {product.unit ||
                                            "Not specified"}
                                    </strong>
                                </div>
                            </div>

                            <div className="product-info-item">
                                <div
                                    className={`product-stock-dot ${product.stock >
                                            0
                                            ? "in-stock"
                                            : "out-stock"
                                        }`}
                                />

                                <div>
                                    <span>
                                        Availability
                                    </span>

                                    <strong>
                                        {product.stock >
                                            0
                                            ? `${product.stock} available`
                                            : "Out of stock"}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        {/* DESCRIPTION */}

                        <div className="product-details-description">
                            <h2>
                                About this product
                            </h2>

                            <p>
                                {product.description ||
                                    "Fresh and quality grocery product carefully selected for your everyday needs."}
                            </p>
                        </div>

                        {/* ADD TO CART */}

                        <button
                            type="button"
                            className="product-details-cart-button"
                            disabled={
                                !product.stock ||
                                product.stock <=
                                0
                            }
                            onClick={() => {
                                if (!user) {
                                    toast.error(
                                        "Please login to add products to your cart."
                                    );

                                    navigate(
                                        "/login",
                                        {
                                            state: {
                                                from: location,
                                            },
                                        }
                                    );

                                    return;
                                }

                                addToCart(
                                    product
                                );

                                toast.success(
                                    `${product.name} added to cart`
                                );
                            }}
                        >
                            <ShoppingCart
                                size={19}
                            />

                            {product.stock > 0
                                ? "Add to Cart"
                                : "Out of Stock"}
                        </button>
                    </div>
                </div>

                {/* =====================================================
                    REVIEWS SECTION
                ===================================================== */}

                <section className="product-reviews-section">
                    <div className="product-reviews-header">
                        <div>
                            <span className="product-reviews-eyebrow">
                                Customer Feedback
                            </span>

                            <h2>
                                Reviews & Ratings
                            </h2>

                            <p>
                                See what customers
                                think about this
                                product.
                            </p>
                        </div>

                        <div className="product-review-overview">
                            <strong>
                                {reviewSummary.averageRating
                                    ? reviewSummary.averageRating.toFixed(
                                        1
                                    )
                                    : "0.0"}
                            </strong>

                            {renderStars(
                                Math.round(
                                    reviewSummary.averageRating
                                )
                            )}

                            <span>
                                {
                                    reviewSummary.reviewCount
                                }{" "}
                                reviews
                            </span>
                        </div>
                    </div>

                    {/* REVIEW FORM */}

                    {reviewEligibility?.eligible && (
                        <div className="product-review-form-card">
                            <h3>
                                Share your
                                experience
                            </h3>

                            <p>
                                You purchased
                                this product.
                                Tell other
                                customers what
                                you think.
                            </p>

                            <form
                                onSubmit={
                                    handleSubmitReview
                                }
                            >
                                <div className="review-form-rating">
                                    <span>
                                        Your rating
                                    </span>

                                    {renderStars(
                                        rating,
                                        true
                                    )}
                                </div>

                                <textarea
                                    value={comment}
                                    onChange={(event) =>
                                        setComment(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    placeholder="Write your review..."
                                    maxLength={500}
                                    rows={5}
                                />

                                <div className="review-form-footer">
                                    <span>
                                        {
                                            comment.length
                                        }
                                        /500
                                    </span>

                                    <button
                                        type="submit"
                                        disabled={
                                            reviewSubmitting
                                        }
                                    >
                                        {reviewSubmitting
                                            ? "Submitting..."
                                            : "Submit Review"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* REVIEW STATUS */}

                    {user &&
                        reviewEligibility &&
                        !reviewEligibility.eligible && (
                            <div className="product-review-status">
                                <Star
                                    size={18}
                                />

                                <span>
                                    {
                                        reviewEligibility.reason
                                    }
                                </span>
                            </div>
                        )}

                    {!user && (
                        <div className="product-review-login-message">
                            <Star size={18} />

                            <span>
                                Login and purchase
                                this product to
                                leave a review.
                            </span>
                        </div>
                    )}

                    {/* REVIEW LIST */}

                    <div className="product-review-list">
                        {reviewLoading ? (
                            <div className="product-review-empty">
                                Loading reviews...
                            </div>
                        ) : reviews.length ===
                            0 ? (
                            <div className="product-review-empty">
                                <Star size={30} />

                                <h3>
                                    No reviews yet
                                </h3>

                                <p>
                                    Be the first
                                    customer to
                                    review this
                                    product.
                                </p>
                            </div>
                        ) : (
                            reviews.map(
                                (review) => (
                                    <article
                                        key={
                                            review._id
                                        }
                                        className="product-review-card"
                                    >
                                        <div className="product-review-user">
                                            {review.userPhoto ? (
                                                <img
                                                    src={getAvatarUrl(review.userPhoto, review.userName)}
                                                    alt={
                                                        review.userName ||
                                                        "Customer"
                                                    }
                                                />
                                            ) : (
                                                <div className="product-review-avatar">
                                                    {(
                                                        review.userName ||
                                                        "C"
                                                    )
                                                        .charAt(
                                                            0
                                                        )
                                                        .toUpperCase()}
                                                </div>
                                            )}

                                            <div>
                                                <strong>
                                                    {review.userName ||
                                                        "GreenBasket Customer"}
                                                </strong>

                                                <div className="product-review-rating">
                                                    {renderStars(
                                                        review.rating
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <p className="product-review-comment">
                                            {
                                                review.comment
                                            }
                                        </p>

                                        <time>
                                            {review.createdAt
                                                ? new Date(
                                                    review.createdAt
                                                ).toLocaleDateString(
                                                    "en-BD",
                                                    {
                                                        year: "numeric",
                                                        month: "short",
                                                        day: "numeric",
                                                    }
                                                )
                                                : ""}
                                        </time>
                                    </article>
                                )
                            )
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ProductDetails;