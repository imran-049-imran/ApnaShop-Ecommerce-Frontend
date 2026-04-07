import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';
import './ProductItems.css';

// ─── Currency formatter (created once, not on every render) ──────────────────
const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

// ─── Static star rating renderer ─────────────────────────────────────────────
const StarRating = ({ rating = 4.5, reviewCount }) => {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;

  return (
    <div className="pi__rating" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: full  }).map((_, i) => <StarIcon key={`f${i}`} type="full"  />)}
      {half === 1                              &&   <StarIcon key="half"   type="half"  />}
      {Array.from({ length: empty }).map((_, i) => <StarIcon key={`e${i}`} type="empty" />)}
      {reviewCount != null && (
        <span className="pi__review-count">({reviewCount})</span>
      )}
    </div>
  );
};

const StarIcon = ({ type }) => (
  <svg className={`pi__star pi__star--${type}`} width="13" height="13"
    viewBox="0 0 24 24" fill={type === 'empty' ? 'none' : 'currentColor'}
    stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    {type === 'half' ? (
      <>
        <defs>
          <linearGradient id="half-grad">
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
          fill="url(#half-grad)" />
      </>
    ) : (
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    )}
  </svg>
);

// ─── Cart quantity controls ───────────────────────────────────────────────────
const CartControls = ({ id, qty, onIncrease, onDecrease }) => (
  <div className="pi__qty" role="group" aria-label="Item quantity">
    <button
      className="pi__qty-btn pi__qty-btn--minus"
      onClick={() => onDecrease(id)}
      aria-label="Remove one item"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>

    <span className="pi__qty-val" aria-live="polite">{qty}</span>

    <button
      className="pi__qty-btn pi__qty-btn--plus"
      onClick={() => onIncrease(id)}
      aria-label="Add one more item"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const ProductItems = ({
  id,
  name,
  description,
  imageUrl,
  price,
  category,
  oldPrice,       // optional — shows discount badge
  rating = 4.5,
  reviewCount,
  badge,          // "new" | "hot" | "sale" — optional
  isWishlisted = false,
}) => {
  const { increaseQty, decreaseQty, quantities } = useContext(StoreContext);
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [imgError,   setImgError]   = useState(false);

  const qty      = quantities[id] || 0;
  const inCart   = qty > 0;
  const discount = oldPrice ? Math.round(((oldPrice - price) / oldPrice) * 100) : null;

  const handleWishlist = (e) => {
    e.preventDefault();       // don't follow the Link
    setWishlisted((v) => !v);
  };

  return (
    <article className="pi" aria-label={name}>

      {/* ── Image ── */}
      <Link to={`/product/${id}`} className="pi__img-link" tabIndex={-1} aria-hidden="true">
        <div className="pi__img-wrap">
          {!imgError ? (
            <img
              src={imageUrl}
              alt={name}
              className="pi__img"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            /* Fallback if image fails */
            <div className="pi__img-fallback" aria-label="Image unavailable">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" opacity=".35">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
          )}

          {/* Badge */}
          {(badge || discount) && (
            <span className={`pi__badge pi__badge--${badge ?? 'sale'}`}>
              {badge === 'new'  ? 'New'
               : badge === 'hot' ? ' Hot'
               : discount ? `${discount}% Off`
               : null}
            </span>
          )}

          {/* Wishlist */}
          <button
            className={`pi__wish ${wishlisted ? 'pi__wish--active' : ''}`}
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={wishlisted}
          >
            <svg width="14" height="14" viewBox="0 0 24 24"
              fill={wishlisted ? 'currentColor' : 'none'}
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
        </div>
      </Link>

      {/* ── Body ── */}
      <div className="pi__body">
        <span className="pi__cat">{category}</span>

        <Link to={`/product/${id}`} className="pi__name-link">
          <h3 className="pi__name">{name}</h3>
        </Link>

        <p className="pi__desc">{description}</p>

        <StarRating rating={rating} reviewCount={reviewCount} />

        {/* Price row */}
        <div className="pi__price-row">
          <span className="pi__price">{INR.format(price)}</span>
          {oldPrice && (
            <span className="pi__old-price">{INR.format(oldPrice)}</span>
          )}
          {discount && (
            <span className="pi__discount">{discount}% off</span>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="pi__footer">
        <Link className="pi__view-btn" to={`/product/${id}`}>
          View Details
        </Link>

        {inCart ? (
          <CartControls
            id={id}
            qty={qty}
            onIncrease={increaseQty}
            onDecrease={decreaseQty}
          />
        ) : (
          <button
            className="pi__add-btn"
            onClick={() => increaseQty(id)}
            aria-label={`Add ${name} to cart`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            Add to Cart
          </button>
        )}
      </div>

    </article>
  );
};

export default ProductItems;