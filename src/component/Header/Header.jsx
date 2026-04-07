import React from "react";
import { useNavigate } from "react-router-dom";
import headerImg from "../../assets/header.png";
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();

  return (
    <div className="hdr">
      {/* Background image */}
      <img src={headerImg} alt="Store banner" className="hdr__img" />

      {/* Dark overlay for text legibility */}
      <div className="hdr__overlay" />

      {/* Content */}
      <div className="hdr__content">
        <span className="hdr__eyebrow">🛍️ New Arrivals Just Dropped</span>

        <h1 className="hdr__title">
          Shop the Best<br />Deals Today
        </h1>

        <p className="hdr__sub">
          Discover thousands of products at unbeatable prices.
          Free delivery on orders above ₹500.
        </p>

        <div className="hdr__actions">
          <button
            className="hdr__btn hdr__btn--primary"
            onClick={() => navigate("/products")}
          >
            Explore Now
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>

          <button
            className="hdr__btn hdr__btn--secondary"
            onClick={() => navigate("/myorders")}
          >
            My Orders
          </button>
        </div>

        {/* Trust badges */}
        <div className="hdr__badges">
          {[
            { icon: "🚚", label: "Free Delivery" },
            { icon: "🔒", label: "Secure Payment" },
            { icon: "↩️", label: "Easy Returns" },
          ].map((b) => (
            <div className="hdr__badge" key={b.label}>
              <span>{b.icon}</span>
              <span>{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Header;