import React, { useContext, useMemo, useState } from "react";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { calculateSubtotal } from "../../util/cartUtils";
import { STRIPE_KEY } from "../../util/contants";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./PlaceOrder.css";

const stripePromise = loadStripe(STRIPE_KEY);

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2,
});

const CARD_STYLE = {
  style: {
    base: {
      fontSize: "15px",
      fontFamily: "'DM Sans', sans-serif",
      color: "#0f172a",
      "::placeholder": { color: "#94a3b8" },
    },
    invalid: { color: "#ef4444" },
  },
};

/* ─── Checkout Form ──────────────────────────────────────────────────────── */
const CheckoutForm = ({ clientSecret, billing, order }) => {
  const stripe   = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { token, setQuantities } = useContext(StoreContext);
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!stripe || !elements) { toast.error("Stripe not ready"); return; }
    setLoading(true);
    try {
      const card = elements.getElement(CardElement);
      if (!card) { toast.error("Card input missing"); setLoading(false); return; }

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card,
          billing_details: {
            name:    `${billing.firstName} ${billing.lastName}`,
            email:   billing.email,
            phone:   billing.phoneNumber,
            address: { line1: billing.address, city: billing.city, state: billing.state, postal_code: billing.zipCode },
          },
        },
      });

      if (error) { toast.error(error.message); navigate("/payment-failed"); return; }

      if (paymentIntent?.status === "succeeded") {
        const stripeOrderId = order.stripeOrderId || order.stripe_order_id;
        await axios.post("http://localhost:8081/api/orders/verify",
          { stripeOrderId, stripePaymentId: paymentIntent.id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        await axios.delete("http://localhost:8081/api/cart/clear",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setQuantities({});
        toast.success("Payment Successful");
        navigate("/payment-success");
        return;
      }
      toast.error("Payment incomplete");
    } catch (err) {
      console.error("Payment error:", err);
      toast.error("Payment failed");
      navigate("/payment-failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="po__payment">
      <div className="po__payment-header">
        <div className="po__payment-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
        </div>
        <div>
          <h3 className="po__payment-title">Secure Payment</h3>
          <p className="po__payment-sub">SSL encrypted · Powered by Stripe</p>
        </div>
      </div>

      <div className="po__card-wrap">
        <label className="po__label">Card Details</label>
        <div className="po__card-input">
          <CardElement options={CARD_STYLE} />
        </div>
      </div>

      <button className="po__pay-btn" disabled={loading} onClick={handlePayment}>
        {loading ? (
          <><span className="po__spinner" /> Processing...</>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
            Pay {INR.format(order.amount)}
          </>
        )}
      </button>
    </div>
  );
};

/* ─── Place Order ────────────────────────────────────────────────────────── */
const FIELDS = [
  { name: "firstName",   label: "First Name",  type: "text",  half: true  },
  { name: "lastName",    label: "Last Name",   type: "text",  half: true  },
  { name: "email",       label: "Email",       type: "email", half: false },
  { name: "phoneNumber", label: "Phone",       type: "tel",   half: false },
  { name: "address",     label: "Address",     type: "text",  half: false },
  { name: "city",        label: "City",        type: "text",  half: true  },
  { name: "state",       label: "State",       type: "text",  half: true  },
  { name: "zipCode",     label: "ZIP Code",    type: "text",  half: false },
];

const PlaceOrder = () => {
  const { productList, quantities, token } = useContext(StoreContext);
  const navigate = useNavigate();

  const [billingData, setBillingData] = useState({
    firstName: "", lastName: "", email: "", phoneNumber: "",
    address: "", city: "", state: "", zipCode: "",
  });
  const [clientSecret, setClientSecret] = useState("");
  const [orderDetails, setOrderDetails] = useState(null);
  const [creating,     setCreating]     = useState(false);

  const onChange = (e) => setBillingData({ ...billingData, [e.target.name]: e.target.value });

  const cartItems = useMemo(
    () => productList.filter((p) => quantities[p.id] > 0),
    [productList, quantities]
  );

  const { total } = calculateSubtotal(cartItems, quantities);
  const shipping   = total > 500 ? 0 : 50;
  const tax        = total * 0.1;
  const grandTotal = total + shipping + tax;

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!token)                                          { toast.error("Please login first"); return navigate("/login"); }
    if (cartItems.length === 0)                          { toast.error("Your cart is empty"); return; }
    if (!grandTotal || isNaN(grandTotal) || grandTotal <= 0) { toast.error("Invalid order amount"); return; }

    setCreating(true);
    try {
      const res = await axios.post(
        "http://localhost:8081/api/orders/create",
        {
          userAddress:  billingData.address,
          phoneNumber:  billingData.phoneNumber,
          email:        billingData.email,
          orderStatus:  "Pending",
          orderedItems: cartItems.map((item) => ({
            productId: item.id,
            quantity:  quantities[item.id],
            price:     item.price * quantities[item.id],
            name:      item.name,
            category:  item.category,
            imageUrl:  item.imageUrl,
          })),
          city:    billingData.city,
          state:   billingData.state,
          zipCode: billingData.zipCode,
          amount:  Number(grandTotal.toFixed(2)),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const secret = res.data.stripeClientSecret || res.data.clientSecret || res.data.client_secret;
      if (!secret?.includes("_secret_")) {
        toast.error("Invalid payment session — check backend response");
        console.error("Expected clientSecret in response but got:", res.data);
        return;
      }
      setClientSecret(secret);
      setOrderDetails(res.data);
      toast.success("Order created. Complete payment.");
    } catch (err) {
      console.error("Order creation error:", err);
      toast.error(err?.response?.data?.message || "Order creation failed");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="po-page">
      <div className="po-wrap">

        <div className="po__title-row">
          <h1 className="po__page-title">Checkout</h1>
          <span className="po__step-badge">
            {!clientSecret ? "Step 1 of 2 — Billing" : "Step 2 of 2 — Payment"}
          </span>
        </div>

        <div className="po__layout">

          {/* LEFT */}
          <div className="po__left">
            {!clientSecret ? (
              <div className="po__section">
                <h2 className="po__section-title">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  Billing Details
                </h2>

                <form onSubmit={submitOrder}>
                  <div className="po__form-grid">
                    {FIELDS.map(({ name, label, type, half }) => (
                      <div key={name} className={`po__field${half ? " po__field--half" : ""}`}>
                        <label className="po__label">{label}</label>
                        <input
                          type={type}
                          name={name}
                          className="po__input"
                          placeholder={label}
                          value={billingData[name]}
                          onChange={onChange}
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <button className="po__continue-btn" type="submit" disabled={creating}>
                    {creating ? (
                      <><span className="po__spinner" /> Creating Order...</>
                    ) : (
                      <>
                        Continue to Payment
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12"/>
                          <polyline points="12 5 19 12 12 19"/>
                        </svg>
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              clientSecret && orderDetails && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckoutForm clientSecret={clientSecret} billing={billingData} order={orderDetails} />
                </Elements>
              )
            )}
          </div>

          {/* RIGHT: Summary */}
          <aside className="po__summary">
            <h2 className="po__section-title">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              Order Summary
            </h2>

            <div className="po__items">
              {cartItems.map((item) => (
                <div className="po__item" key={item.id}>
                  <div className="po__item-left">
                    <span className="po__item-name">{item.name}</span>
                    <span className="po__item-qty">× {quantities[item.id]}</span>
                  </div>
                  <span className="po__item-price">{INR.format(item.price * quantities[item.id])}</span>
                </div>
              ))}
            </div>

            <div className="po__summary-rows">
              <div className="po__summary-row">
                <span>Subtotal</span><span>{INR.format(total)}</span>
              </div>
              <div className="po__summary-row">
                <span>Shipping</span>
                <span className={shipping === 0 ? "po__free" : ""}>{shipping === 0 ? "FREE" : INR.format(shipping)}</span>
              </div>
              <div className="po__summary-row">
                <span>Tax (10%)</span><span>{INR.format(tax)}</span>
              </div>
            </div>

            <div className="po__rule" />

            <div className="po__total">
              <span>Total</span>
              <span>{INR.format(grandTotal)}</span>
            </div>

            {shipping === 0 && (
              <div className="po__free-badge">Free shipping applied!</div>
            )}
          </aside>

        </div>
      </div>
    </div>
  );
};

export default PlaceOrder;