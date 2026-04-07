import React, { useContext, useState, useId } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { StoreContext } from "../../context/StoreContext";
import { login } from "../../service/authService";
import loginImage from "../../assets/login.png";
import "./Login.css";

// ─── Constants ────────────────────────────────────────────────────────────────
const INITIAL_FORM = { email: "", password: "", remember: false };

// ─── Sub-component: Password field with show/hide toggle ─────────────────────
const PasswordInput = ({ value, onChange, disabled }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="login__input-wrap">
      <input
        className="login__input"
        type={visible ? "text" : "password"}
        name="password"
        placeholder="Enter your password"
        autoComplete="current-password"
        required
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
      <button
        type="button"
        className="login__eye"
        onClick={() => setVisible(v => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        tabIndex={0}
      >
        {visible ? (
          // Eye-off
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          // Eye
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Login = () => {
  const { setToken, loadCartData } = useContext(StoreContext);
  const navigate   = useNavigate();
  const emailId    = useId();          // stable, unique id for label/input pair
  const passwordId = useId();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});   // inline field validation

  // ── Handlers ──
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    // Clear field error on change
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!formData.email)    next.email    = "Email is required";
    if (!formData.password) next.password = "Password is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await login(formData);

      if (response.status === 200) {
        const { token } = response.data;
        setToken(token);
        // Persist according to "Remember Me"
        const storage = formData.remember ? localStorage : sessionStorage;
        storage.setItem("token", token);

        toast.success("Welcome back!");
        await loadCartData(token);
        navigate("/");
      } else {
        toast.error("Invalid credentials. Please try again.");
      }
    } catch (err) {
      const msg = err?.response?.data?.message ?? "Invalid email or password";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
  };

  return (
    <div
      className="login"
      style={{ backgroundImage: `url(${loginImage})` }}
      aria-label="Login page"
    >
      {/* Overlay for readability over background */}
      <div className="login__overlay" aria-hidden="true" />

      <div className="login__card" role="main">
        {/* Header */}
        <div className="login__header">
          <div className="login__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h1 className="login__title">Welcome back</h1>
          <p className="login__subtitle">Sign in to continue shopping</p>
        </div>

        <form onSubmit={handleSubmit} noValidate aria-label="Login form">

          {/* Email */}
          <div className="login__field">
            <label className="login__label" htmlFor={emailId}>Email address</label>
            <input
              id={emailId}
              className={`login__input ${errors.email ? "login__input--error" : ""}`}
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? `${emailId}-err` : undefined}
            />
            {errors.email && (
              <span className="login__error" id={`${emailId}-err`} role="alert">
                {errors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="login__field">
            <div className="login__label-row">
              <label className="login__label" htmlFor={passwordId}>Password</label>
              <Link to="/forgot-password" className="login__forgot" tabIndex={0}>
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              id={passwordId}
            />
            {errors.password && (
              <span className="login__error" role="alert">{errors.password}</span>
            )}
          </div>

          {/* Remember Me */}
          <label className="login__remember">
            <input
              type="checkbox"
              name="remember"
              checked={formData.remember}
              onChange={handleChange}
              disabled={loading}
              className="login__checkbox"
            />
            <span className="login__remember-label">Remember me for 30 days</span>
          </label>

          {/* Submit */}
          <button
            className="login__btn login__btn--primary"
            type="submit"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <>
                <span className="login__spinner" aria-hidden="true" />
                Signing in…
              </>
            ) : "Sign In"}
          </button>

          {/* Reset */}
          <button
            className="login__btn login__btn--ghost"
            type="button"
            onClick={handleReset}
            disabled={loading}
          >
            Clear form
          </button>

          {/* Register */}
          <p className="login__register">
            Don't have an account?{" "}
            <Link to="/register" className="login__register-link">Create one</Link>
          </p>

        </form>
      </div>
    </div>
  );
};

export default Login;