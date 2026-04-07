import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchProductDetails } from "../../service/productService";
import { toast } from "react-toastify";
import { StoreContext } from "../../context/StoreContext";
import "./ProductDetails.css";

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const StarRating = ({ rating = 4.5 }) => {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <div className="pd__stars" aria-label={`${rating} out of 5`}>
      {Array.from({ length: full  }).map((_, i) => <Star key={`f${i}`} type="full"  />)}
      {half                                      && <Star key="h"       type="half"  />}
      {Array.from({ length: empty }).map((_, i) => <Star key={`e${i}`} type="empty" />)}
      <span className="pd__rating-val">{rating}</span>
    </div>
  );
};

const Star = ({ type }) => (
  <svg width="14" height="14" viewBox="0 0 24 24"
    fill={type === "empty" ? "none" : "currentColor"}
    stroke="currentColor" strokeWidth="1.5"
    className={`pd__star pd__star--${type}`} aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const ProductDetails = () => {
  const { id } = useParams();
  const { increaseQty, quantities } = useContext(StoreContext);
  const navigate = useNavigate();

  const [product,  setProduct]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [imgError, setImgError] = useState(false);
  const [added,    setAdded]    = useState(false);

  const qty = product ? (quantities[product.id] || 0) : 0;

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProductDetails(id);
        setProduct(data);
      } catch {
        toast.error("Error displaying the product details.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddToCart = () => {
    increaseQty(product.id);
    setAdded(true);
    toast.success("Added to cart!");
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    increaseQty(product.id);
    navigate("/cart");
  };

  // ── Loading skeleton ──
  if (loading) return (
    <div className="pd-page">
      <div className="pd-container">
        <div className="pd__skeleton-img" />
        <div className="pd__skeleton-body">
          {[80, 55, 40, 90, 90, 60].map((w, i) => (
            <div key={i} className="pd__skeleton-line" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  return (
    <div className="pd-page">
      <div className="pd-container">

        {/* ── Left: Image ── */}
        <div className="pd__img-col">
          <div className="pd__img-card">
            {!imgError && product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="pd__img"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="pd__img-fallback">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none"
                  stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <span>No Image</span>
              </div>
            )}
          </div>

          {/* Action buttons below image on mobile */}
          <div className="pd__actions pd__actions--mobile">
            <button
              className={`pd__btn-cart${added ? " pd__btn-cart--added" : ""}`}
              onClick={handleAddToCart}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              {added ? "Added!" : "Add to Cart"}
            </button>
            <button className="pd__btn-buy" onClick={handleBuyNow}>
              Buy Now
            </button>
          </div>
        </div>

        {/* ── Right: Info ── */}
        <div className="pd__info-col">

          {/* Category */}
          <div className="pd__category-row">
            <span className="pd__cat-pill">{product.category}</span>
            {product.inStock === false && (
              <span className="pd__out-of-stock">Out of Stock</span>
            )}
          </div>

          {/* Name */}
          <h1 className="pd__name">{product.name}</h1>

          {/* Rating */}
          <div className="pd__rating-row">
            <StarRating rating={product.rating ?? 4.5} />
            {product.reviewCount && (
              <span className="pd__review-count">({product.reviewCount} reviews)</span>
            )}
          </div>

          {/* Divider */}
          <div className="pd__rule" />

          {/* Price */}
          <div className="pd__price-block">
            <span className="pd__price">{INR.format(product.price)}</span>
            {product.oldPrice && (
              <>
                <span className="pd__old-price">{INR.format(product.oldPrice)}</span>
                <span className="pd__discount">{discount}% off</span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="pd__desc">{product.description}</p>

          {/* Meta rows */}
          <div className="pd__meta">
            {product.brand && (
              <div className="pd__meta-row">
                <span className="pd__meta-key">Brand</span>
                <span className="pd__meta-val">{product.brand}</span>
              </div>
            )}
            <div className="pd__meta-row">
              <span className="pd__meta-key">Category</span>
              <span className="pd__meta-val">{product.category}</span>
            </div>
            {qty > 0 && (
              <div className="pd__meta-row">
                <span className="pd__meta-key">In Cart</span>
                <span className="pd__meta-val pd__meta-val--accent">{qty} item{qty > 1 ? "s" : ""}</span>
              </div>
            )}
          </div>

          {/* Delivery badge */}
          <div className="pd__delivery">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="1"/>
              <path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            Free delivery on orders above ₹500
          </div>

          {/* CTA Buttons — desktop */}
          <div className="pd__actions pd__actions--desktop">
            <button
              className={`pd__btn-cart${added ? " pd__btn-cart--added" : ""}`}
              onClick={handleAddToCart}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              {added ? "Added!" : "Add to Cart"}
            </button>
            <button className="pd__btn-buy" onClick={handleBuyNow}>
              Buy Now
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductDetails;