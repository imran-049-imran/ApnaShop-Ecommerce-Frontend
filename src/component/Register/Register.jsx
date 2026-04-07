import React, { useState, useId, useCallback } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import { registerUser } from '../../service/authService';
import loginImage from "../../assets/login.png";
import "./Register.css";

// ─── Constants ────────────────────────────────────────────────────────────────
const INITIAL_FORM = { name: '', email: '', password: '', confirmPassword: '', terms: false };

const PASSWORD_RULES = [
  { label: 'At least 6 characters', test: (p) => p.length >= 6 },
  { label: 'One uppercase letter',   test: (p) => /[A-Z]/.test(p) },
  { label: 'One number',             test: (p) => /\d/.test(p) },
];

// ─── Password strength helper ─────────────────────────────────────────────────
const getStrength = (password) => {
  if (!password) return 0;
  const passed = PASSWORD_RULES.filter(r => r.test(password)).length;
  return passed; // 0 | 1 | 2 | 3
};

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Strong'];
const STRENGTH_COLORS = ['', '#dc2626', '#f59e0b', '#16a34a'];

// ─── Sub-component: Password field with show/hide toggle ──────────────────────
const PasswordInput = ({ id, name, value, onChange, disabled, placeholder, autoComplete }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="reg__input-wrap">
      <input
        id={id}
        className="reg__input"
        type={visible ? 'text' : 'password'}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required
      />
      <button
        type="button"
        className="reg__eye"
        onClick={() => setVisible(v => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        tabIndex={0}
      >
        {visible ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Register = () => {
  const navigate  = useNavigate();
  const nameId    = useId();
  const emailId   = useId();
  const passId    = useId();
  const confId    = useId();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);

  const strength = getStrength(formData.password);

  // ── Handlers ──
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }, [errors]);

  const validate = () => {
    const next = {};
    if (!formData.name.trim())    next.name    = 'Full name is required';
    if (!formData.email.trim())   next.email   = 'Email is required';
    if (!formData.password)       next.password = 'Password is required';
    else if (formData.password.length < 6)
                                  next.password = 'Must be at least 6 characters';
    if (formData.password !== formData.confirmPassword)
                                  next.confirmPassword = 'Passwords do not match';
    if (!formData.terms)          next.terms   = 'You must accept the terms';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await registerUser({
        name:     formData.name.trim(),
        email:    formData.email.trim(),
        password: formData.password,
      });

      if (response.status === 201) {
        toast.success('Account created! Please sign in. 🎉');
        navigate('/login');
      } else {
        toast.error('Registration failed. Please try again.');
      }
    } catch (err) {
      const msg = err?.response?.data?.message ?? 'Unable to register. Please try again.';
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
      className="reg"
      style={{ backgroundImage: `url(${loginImage})` }}
      aria-label="Register page"
    >
      <div className="reg__overlay" aria-hidden="true" />

      <div className="reg__card" role="main">

        {/* ── Header ── */}
        <div className="reg__header">
          <div className="reg__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>
          <h1 className="reg__title">Create account</h1>
          <p className="reg__subtitle">Join us — it only takes a minute</p>
        </div>

        <form onSubmit={handleSubmit} noValidate aria-label="Registration form">

          {/* Full Name */}
          <div className="reg__field">
            <label className="reg__label" htmlFor={nameId}>Full Name</label>
            <input
              id={nameId}
              className={`reg__input ${errors.name ? 'reg__input--error' : ''}`}
              type="text"
              name="name"
              placeholder="John Doe"
              autoComplete="name"
              required
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.name}
            />
            {errors.name && <span className="reg__error" role="alert">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="reg__field">
            <label className="reg__label" htmlFor={emailId}>Email address</label>
            <input
              id={emailId}
              className={`reg__input ${errors.email ? 'reg__input--error' : ''}`}
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.email}
            />
            {errors.email && <span className="reg__error" role="alert">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="reg__field">
            <label className="reg__label" htmlFor={passId}>Password</label>
            <PasswordInput
              id={passId}
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              placeholder="Min. 6 characters"
              autoComplete="new-password"
            />
            {errors.password && <span className="reg__error" role="alert">{errors.password}</span>}

            {/* Password strength meter */}
            {formData.password && (
              <div className="reg__strength" aria-label={`Password strength: ${STRENGTH_LABELS[strength]}`}>
                <div className="reg__strength-bars">
                  {[1, 2, 3].map(i => (
                    <div
                      key={i}
                      className="reg__strength-bar"
                      style={{ background: i <= strength ? STRENGTH_COLORS[strength] : '#e5e7eb' }}
                    />
                  ))}
                </div>
                <span className="reg__strength-label" style={{ color: STRENGTH_COLORS[strength] }}>
                  {STRENGTH_LABELS[strength]}
                </span>
              </div>
            )}

            {/* Password rules checklist */}
            {formData.password && (
              <ul className="reg__rules" aria-label="Password requirements">
                {PASSWORD_RULES.map(rule => (
                  <li key={rule.label} className={`reg__rule ${rule.test(formData.password) ? 'reg__rule--pass' : ''}`}>
                    <span className="reg__rule-icon" aria-hidden="true">
                      {rule.test(formData.password) ? '✓' : '○'}
                    </span>
                    {rule.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Confirm Password */}
          <div className="reg__field">
            <label className="reg__label" htmlFor={confId}>Confirm Password</label>
            <PasswordInput
              id={confId}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
            {errors.confirmPassword && (
              <span className="reg__error" role="alert">{errors.confirmPassword}</span>
            )}
            {/* Live match indicator */}
            {formData.confirmPassword && !errors.confirmPassword && (
              <span className={`reg__match ${formData.password === formData.confirmPassword ? 'reg__match--ok' : 'reg__match--no'}`}>
                {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
              </span>
            )}
          </div>

          {/* Terms */}
          <label className={`reg__terms ${errors.terms ? 'reg__terms--error' : ''}`}>
            <input
              type="checkbox"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
              disabled={loading}
              className="reg__checkbox"
            />
            <span>
              I agree to the{' '}
              <Link to="/terms" className="reg__link" tabIndex={0}>Terms & Conditions</Link>
              {' '}and{' '}
              <Link to="/privacy" className="reg__link" tabIndex={0}>Privacy Policy</Link>
            </span>
          </label>
          {errors.terms && <span className="reg__error" role="alert">{errors.terms}</span>}

          {/* Submit */}
          <button
            className="reg__btn reg__btn--primary"
            type="submit"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <><span className="reg__spinner" aria-hidden="true" />Creating account…</>
            ) : 'Create Account'}
          </button>

          {/* Reset */}
          <button
            className="reg__btn reg__btn--ghost"
            type="button"
            onClick={handleReset}
            disabled={loading}
          >
            Clear form
          </button>

          {/* Sign in link */}
          <p className="reg__signin">
            Already have an account?{' '}
            <Link to="/login" className="reg__link reg__link--bold">Sign In</Link>
          </p>

        </form>
      </div>
    </div>
  );
};

export default Register;