import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "./Contact.css";

const INITIAL = { firstName: "", lastName: "", email: "", message: "" };

const Contact = () => {
  const [formData, setFormData] = useState(INITIAL);
  const [loading,  setLoading]  = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post("http://localhost:8081/api/contact", formData);
      toast.success("Message sent successfully!");
      setFormData(INITIAL);
    } catch {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ct-page">

      {/* ── Hero ── */}
      <div className="ct-hero">
        <span className="ct-hero__eyebrow">💬 We're here to help</span>
        <h1 className="ct-hero__title">Contact Our Store</h1>
        <p className="ct-hero__sub">
          Have questions about products, orders, or support? Reach out anytime.
        </p>
      </div>

      {/* ── Body ── */}
      <div className="ct-body">
        <div className="ct-grid">

          {/* ── Left: Info cards ── */}
          <div className="ct-info">
            {[
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.22 1.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.13 1 .4 1.97.74 2.9a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.18-1.18a2 2 0 012.11-.45c.93.34 1.9.61 2.9.74A2 2 0 0122 16.92z"/></svg>,
                title: "Phone Support",
                value: "+91 98765 43210",
                sub: "Mon–Sat, 9am–7pm IST",
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
                title: "Email Us",
                value: "support@yourstore.com",
                sub: "We reply within 24 hours",
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
                title: "Visit Us",
                value: "Mumbai, Maharashtra",
                sub: "India — 400001",
              },
            ].map((item) => (
              <div className="ct-card" key={item.title}>
                <div className="ct-card__icon">{item.icon}</div>
                <div>
                  <p className="ct-card__title">{item.title}</p>
                  <p className="ct-card__value">{item.value}</p>
                  <p className="ct-card__sub">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Right: Form ── */}
          <div className="ct-form-wrap">
            <h2 className="ct-form-heading">Send a Message</h2>

            <form onSubmit={handleSubmit}>
              <div className="ct-row">
                <div className="ct-field">
                  <label className="ct-label">First Name</label>
                  <input type="text" name="firstName" className="ct-input"
                    placeholder="First name" value={formData.firstName}
                    onChange={handleChange} required />
                </div>
                <div className="ct-field">
                  <label className="ct-label">Last Name</label>
                  <input type="text" name="lastName" className="ct-input"
                    placeholder="Last name" value={formData.lastName}
                    onChange={handleChange} required />
                </div>
              </div>

              <div className="ct-field">
                <label className="ct-label">Email Address</label>
                <input type="email" name="email" className="ct-input"
                  placeholder="example@gmail.com" value={formData.email}
                  onChange={handleChange} required />
              </div>

              <div className="ct-field">
                <label className="ct-label">Your Message</label>
                <textarea name="message" className="ct-input ct-textarea"
                  placeholder="Write your message here..." rows="5"
                  value={formData.message} onChange={handleChange} required />
              </div>

              <button className="ct-submit" type="submit" disabled={loading}>
                {loading ? (
                  <><span className="ct-spinner" /> Sending...</>
                ) : (
                  <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Contact;