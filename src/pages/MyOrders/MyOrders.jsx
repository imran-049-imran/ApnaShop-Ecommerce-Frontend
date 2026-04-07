import React, { useContext, useEffect, useState } from "react";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import "./MyOrders.css";

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const STATUS_CONFIG = {
  CONFIRMED:  { color: "green",  label: "Confirmed"   },
  CREATED:    { color: "blue",   label: "Order Placed" },
  Processing: { color: "amber",  label: "Processing"  },
  Shipped:    { color: "blue",   label: "Shipped"     },
  Delivered:  { color: "green",  label: "Delivered"   },
  Cancelled:  { color: "red",    label: "Cancelled"   },
  PENDING:    { color: "amber",  label: "Pending"     },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || { color: "gray", label: status };
  return <span className={`mo__status mo__status--${cfg.color}`}>{cfg.label}</span>;
};

const DeliveryIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1"/>
    <path d="M16 8h4l3 5v3h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const RefreshIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

const MyOrders = () => {
  const { token } = useContext(StoreContext);
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await axios.get("http://localhost:8081/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);

  return (
    <div className="mo-page">
      <div className="mo-container">

        {/* ── Header ── */}
        <div className="mo__header">
          <div>
            <h2 className="mo__title">My Orders</h2>
            <p className="mo__subtitle">
              {orders.length > 0
                ? `${orders.length} order${orders.length > 1 ? "s" : ""} placed`
                : "Track all your orders here"}
            </p>
          </div>
          <button
            className={`mo__refresh${refreshing ? " mo__refresh--spinning" : ""}`}
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            aria-label="Refresh orders"
          >
            <RefreshIcon />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div className="mo__skeletons">
            {[1, 2, 3].map((i) => (
              <div key={i} className="mo__skeleton-row">
                <div className="mo__sk-icon" />
                <div className="mo__sk-body">
                  <div className="mo__sk-line" style={{ width: "60%" }} />
                  <div className="mo__sk-line" style={{ width: "40%" }} />
                </div>
                <div className="mo__sk-badge" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="mo__empty">
            <div className="mo__empty-icon"><DeliveryIcon /></div>
            <h4 className="mo__empty-title">No orders yet</h4>
            <p className="mo__empty-sub">Your placed orders will appear here.</p>
          </div>
        ) : (
          <div className="mo__list">
            {orders.map((order, idx) => (
              <div className="mo__card" key={order.id || idx}>

                {/* Icon */}
                <div className="mo__icon-wrap">
                  <DeliveryIcon />
                </div>

                {/* Items + meta */}
                <div className="mo__body">
                  <p className="mo__items">
                    {order.orderedItems.map((item, i) =>
                      `${item.name} × ${item.quantity}${i < order.orderedItems.length - 1 ? ", " : ""}`
                    )}
                  </p>
                  <div className="mo__meta">
                    <span className="mo__meta-item">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                        <line x1="3" y1="6" x2="21" y2="6"/>
                        <path d="M16 10a4 4 0 01-8 0"/>
                      </svg>
                      {order.orderedItems.length} item{order.orderedItems.length > 1 ? "s" : ""}
                    </span>
                    <span className="mo__meta-dot">·</span>
                    <span className="mo__meta-item mo__meta-item--price">
                      {INR.format(order.amount)}
                    </span>
                    {order.email && (
                      <>
                        <span className="mo__meta-dot">·</span>
                        <span className="mo__meta-item">{order.email}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Status */}
                <div className="mo__right">
                  <StatusBadge status={order.orderStatus} />
                  {order.paymentStatus && (
                    <span className={`mo__pay-status${order.paymentStatus === "PENDING" ? " mo__pay-status--pending" : ""}`}>
                      {order.paymentStatus === "PENDING" ? "Payment Pending" : "Paid"}
                    </span>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default MyOrders;