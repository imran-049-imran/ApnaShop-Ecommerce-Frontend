import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./PaymentSuccess.css";

const PaymentSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="ps-page">
      <div className="ps-card">

        {/* Animated checkmark icon */}
        <div className="ps-icon">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h2 className="ps-title">Payment Successful!</h2>
        <p className="ps-sub">
          Your order has been placed successfully.
          Thank you for shopping with us!
        </p>

        {/* Order confirmation info */}
        <div className="ps-info">
          {[
            { icon: "📦", text: "Your order is being prepared" },
            { icon: "📧", text: "Confirmation sent to your email" },
            { icon: "🚚", text: "Track your order in My Orders" },
          ].map((item, i) => (
            <div className="ps-info-row" key={i}>
              <span className="ps-info-emoji">{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="ps-actions">
          <button className="ps-btn ps-btn--primary" onClick={() => navigate("/myorders")}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            View My Orders
          </button>

          <Link to="/explore-product" className="ps-btn ps-btn--secondary">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
            </svg>
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PaymentSuccess;