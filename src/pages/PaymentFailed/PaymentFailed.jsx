import React from "react";
import { Link } from "react-router-dom";
import "./PaymentFailed.css";

const PaymentFailed = () => {
  return (
    <div className="pf-page">
      <div className="pf-card">

        {/* Icon */}
        <div className="pf-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>

        <h2 className="pf-title">Payment Failed</h2>
        <p className="pf-sub">
          Unfortunately, your payment could not be processed.
          Please check your details and try again.
        </p>

        {/* Tips */}
        <div className="pf-tips">
          {[
            "Check your card details are correct",
            "Ensure sufficient balance is available",
            "Try a different payment method",
          ].map((tip, i) => (
            <div className="pf-tip" key={i}>
              <span className="pf-tip-dot" />
              {tip}
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="pf-actions">
          <Link to="/order" className="pf-btn pf-btn--primary">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 .49-3.51" />
            </svg>
            Try Again
          </Link>
          <Link to="/cart" className="pf-btn pf-btn--secondary">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to Cart
          </Link>
        </div>

        <p className="pf-help">
          Need help?{" "}
          <a href="mailto:support@yourstore.com" className="pf-link">
            Contact support
          </a>
        </p>

      </div>
    </div>
  );
};

export default PaymentFailed;