import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { calculateSubtotal } from "../../util/cartUtils";
import "./Cart.css";

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const Cart = () => {
  const navigate = useNavigate();
  const { productList, increaseQty, decreaseQty, quantities, removeItem } =
    useContext(StoreContext);

  const [imgErrors, setImgErrors] = useState({});

  const cartItems = productList.filter((p) => quantities[p.id] > 0);
  const { subtotal, shipping, tax, total } = calculateSubtotal(cartItems, quantities);
  const isFreeShipping = shipping === 0;

  return (
    <div className="cart-page">
      <div className="cart-wrap">

        {/* ── Back link ── */}
        <Link to="/" className="cart-back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Continue Shopping
        </Link>

        <div className="cart-layout">

          {/* ── LEFT: Items ── */}
          <div className="cart-left">
            <div className="cart-header">
              <h1 className="cart-title">Shopping Cart</h1>
              {cartItems.length > 0 && (
                <span className="cart-count">{cartItems.length} item{cartItems.length > 1 ? "s" : ""}</span>
              )}
            </div>

            {cartItems.length === 0 ? (
              <div className="cart-empty">
                <div className="cart-empty-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                  </svg>
                </div>
                <h4>Your cart is empty</h4>
                <p>Add items to get started</p>
                <Link to="/" className="cart-shop-btn">Browse Products</Link>
              </div>
            ) : (
              <div className="cart-items">
                {cartItems.map((product) => {
                  const qty      = quantities[product.id];
                  const itemTotal = product.price * qty;
                  const hasImgErr = imgErrors[product.id];

                  return (
                    <div className="cart-item" key={product.id}>

                      {/* Image */}
                      <div className="cart-item__img-wrap">
                        {!hasImgErr && product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="cart-item__img"
                            onError={() => setImgErrors((p) => ({ ...p, [product.id]: true }))}
                          />
                        ) : (
                          <div className="cart-item__img-fallback">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                              stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round">
                              <rect x="3" y="3" width="18" height="18" rx="2"/>
                              <circle cx="8.5" cy="8.5" r="1.5"/>
                              <polyline points="21 15 16 10 5 21"/>
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="cart-item__info">
                        <span className="cart-item__cat">{product.category}</span>
                        <h3 className="cart-item__name">{product.name}</h3>
                        <span className="cart-item__unit-price">
                          {INR.format(product.price)} each
                        </span>
                      </div>

                      {/* Controls */}
                      <div className="cart-item__controls">
                        <div className="cart-item__qty">
                          <button
                            className="cart-item__qty-btn"
                            onClick={() => decreaseQty(product.id)}
                            aria-label="Decrease quantity"
                          >−</button>
                          <span className="cart-item__qty-val">{qty}</span>
                          <button
                            className="cart-item__qty-btn"
                            onClick={() => increaseQty(product.id)}
                            aria-label="Increase quantity"
                          >+</button>
                        </div>

                        <div className="cart-item__price">{INR.format(itemTotal)}</div>

                        <button
                          className="cart-item__remove"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                            <path d="M10 11v6M14 11v6"/>
                            <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                          </svg>
                          Remove
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── RIGHT: Summary ── */}
          {cartItems.length > 0 && (
            <aside className="cart-summary">
              <h2 className="cart-summary__title">Order Summary</h2>

              <div className="cart-summary__rows">
                <div className="cart-summary__row">
                  <span>Subtotal ({cartItems.length} item{cartItems.length > 1 ? "s" : ""})</span>
                  <span>{INR.format(subtotal)}</span>
                </div>
                <div className="cart-summary__row">
                  <span>Shipping</span>
                  <span className={isFreeShipping ? "cart-summary__free" : ""}>
                    {isFreeShipping ? "FREE" : INR.format(shipping)}
                  </span>
                </div>
                <div className="cart-summary__row">
                  <span>Tax (10%)</span>
                  <span>{INR.format(tax)}</span>
                </div>
              </div>

              {isFreeShipping && (
                <div className="cart-summary__badge">
                  🎉 You qualify for free shipping!
                </div>
              )}

              <div className="cart-summary__rule" />

              <div className="cart-summary__total">
                <span>Total</span>
                <span>{INR.format(total)}</span>
              </div>

              <button
                className="cart-summary__checkout"
                onClick={() => navigate("/order")}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="15" height="13" rx="1"/>
                  <path d="M16 8h4l3 5v3h-7V8z"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/>
                  <circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                Proceed to Checkout
              </button>

              <p className="cart-summary__secure">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
                Secure checkout — SSL encrypted
              </p>
            </aside>
          )}

        </div>
      </div>
    </div>
  );
};

export default Cart;