import { useState } from "react";


/**
 * Register Component
 *
 * Fixed issues:
 * 1. Form state was being overwritten — fixed by spreading previous state with ...prev
 * 2. API call was missing `await` — fixed to properly resolve the Promise
 * 3. Missing Content-Type header — added "Content-Type": "application/json"
 * 4. No validation — added email regex, phone format check, and empty field checks
 * 5. No error handling — wrapped in try/catch, handles network and server errors
 */

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .rg-root {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f0e8;
    background-image:
      radial-gradient(circle at 20% 50%, rgba(210,180,140,0.18) 0%, transparent 60%),
      radial-gradient(circle at 80% 20%, rgba(180,140,100,0.12) 0%, transparent 50%);
    font-family: 'DM Sans', sans-serif;
    padding: 2rem;
  }

  .rg-card {
    background: #fffdf7;
    border: 1px solid #e2d9c8;
    border-radius: 2px;
    padding: 3rem 3.5rem;
    width: 100%;
    max-width: 440px;
    box-shadow:
      0 2px 4px rgba(0,0,0,0.04),
      0 12px 40px rgba(0,0,0,0.08);
    position: relative;
    overflow: hidden;
  }

  .rg-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: linear-gradient(90deg, #8b6914, #c4921a, #8b6914);
  }

  .rg-title {
    font-family: 'DM Serif Display', serif;
    font-size: 2rem;
    color: #1a1410;
    line-height: 1.1;
    margin-bottom: 0.4rem;
  }

  .rg-title em {
    font-style: italic;
    color: #9a7520;
  }

  .rg-subtitle {
    font-size: 0.82rem;
    color: #8a7d6a;
    letter-spacing: 0.04em;
    margin-bottom: 2.4rem;
    font-weight: 300;
  }

  .rg-field {
    margin-bottom: 1.3rem;
  }

  .rg-label {
    display: block;
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #6b5e4e;
    margin-bottom: 0.45rem;
  }

  .rg-input {
    width: 100%;
    padding: 0.75rem 1rem;
    background: #faf7f0;
    border: 1px solid #d9cfbf;
    border-radius: 2px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.92rem;
    color: #1a1410;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
  }

  .rg-input:focus {
    border-color: #9a7520;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(154,117,32,0.1);
  }

  .rg-input.error {
    border-color: #c0392b;
    background: #fff8f8;
  }

  .rg-error {
    font-size: 0.75rem;
    color: #c0392b;
    margin-top: 0.3rem;
    display: flex;
    align-items: center;
    gap: 0.3rem;
  }

  .rg-btn {
    width: 100%;
    padding: 0.9rem;
    background: #8b6914;
    color: #fff;
    border: none;
    border-radius: 2px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.82rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    cursor: pointer;
    margin-top: 0.6rem;
    transition: background 0.2s, transform 0.1s, box-shadow 0.2s;
    position: relative;
    overflow: hidden;
  }

  .rg-btn:hover:not(:disabled) {
    background: #9a7520;
    box-shadow: 0 4px 16px rgba(139,105,20,0.3);
    transform: translateY(-1px);
  }

  .rg-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .rg-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .rg-toast {
    margin-top: 1.2rem;
    padding: 0.8rem 1rem;
    border-radius: 2px;
    font-size: 0.85rem;
    font-weight: 400;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    animation: slideIn 0.25s ease;
  }

  .rg-toast.success {
    background: #f0f9f0;
    border: 1px solid #7aba7a;
    color: #2d6a2d;
  }

  .rg-toast.error {
    background: #fdf0f0;
    border: 1px solid #e09090;
    color: #8b2020;
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .rg-spinner {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 2px solid rgba(255,255,255,0.4);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    vertical-align: middle;
    margin-right: 6px;
  }

  @keyframes spin { to { transform: rotate(360deg); } }
`;

// ─── Validation helpers ────────────────────────────────────────────────────────
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s\-().]{7,15}$/;

function validate(form) {
  const errors = {};
  if (!form.name.trim())            errors.name  = "Name is required.";
  if (!form.email.trim())           errors.email = "Email is required.";
  else if (!EMAIL_REGEX.test(form.email)) errors.email = "Enter a valid email address.";
  if (!form.phone.trim())           errors.phone = "Phone is required.";
  else if (!PHONE_REGEX.test(form.phone)) errors.phone = "Enter a valid phone number.";
  return errors;
}

// ─── Component ─────────────────────────────────────────────────────────────────
export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: "success"|"error", message }
  const [loading, setLoading] = useState(false);

  // FIX 1: Spread previous state so other fields are not overwritten
  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear field error on change
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    // FIX 4: Validate before sending
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);

    try {
      // FIX 2: Added `await` so the Promise resolves correctly
      // FIX 3: Added Content-Type header so the server can parse JSON
      // FIX 5: Wrapped in try/catch for network errors
      const response = await fetch("https://example.com/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setStatus({ type: "success", message: "You're registered! Check your inbox for confirmation." });
        setForm({ name: "", email: "", phone: "" });
      } else {
        // Handle non-2xx HTTP errors
        const data = await response.json().catch(() => ({}));
        setStatus({
          type: "error",
          message: data?.message || `Registration failed (${response.status}). Please try again.`,
        });
      }
    } catch (err) {
      // Handle network-level errors (no connection, CORS, etc.)
      setStatus({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="rg-root">
        <div className="rg-card">
          <h1 className="rg-title">Create an <em>account</em></h1>
          <p className="rg-subtitle">Fill in your details to get started</p>

          <div onSubmit={handleSubmit}>
            {/* Name */}
            <div className="rg-field">
              <label className="rg-label" htmlFor="rg-name">Full Name</label>
              <input
                id="rg-name"
                className={`rg-input${fieldErrors.name ? " error" : ""}`}
                placeholder="Jane Smith"
                value={form.name}
                onChange={handleChange("name")}
              />
              {fieldErrors.name && <p className="rg-error">⚠ {fieldErrors.name}</p>}
            </div>

            {/* Email */}
            <div className="rg-field">
              <label className="rg-label" htmlFor="rg-email">Email Address</label>
              <input
                id="rg-email"
                type="email"
                className={`rg-input${fieldErrors.email ? " error" : ""}`}
                placeholder="jane@example.com"
                value={form.email}
                onChange={handleChange("email")}
              />
              {fieldErrors.email && <p className="rg-error">⚠ {fieldErrors.email}</p>}
            </div>

            {/* Phone */}
            <div className="rg-field">
              <label className="rg-label" htmlFor="rg-phone">Phone Number</label>
              <input
                id="rg-phone"
                type="tel"
                className={`rg-input${fieldErrors.phone ? " error" : ""}`}
                placeholder="+1 555 000 0000"
                value={form.phone}
                onChange={handleChange("phone")}
              />
              {fieldErrors.phone && <p className="rg-error">⚠ {fieldErrors.phone}</p>}
            </div>

            <button className="rg-btn" disabled={loading} onClick={handleSubmit}>
              {loading && <span className="rg-spinner" />}
              {loading ? "Registering…" : "Register"}
            </button>
          </div>

          {status && (
            <div className={`rg-toast ${status.type}`}>
              {status.type === "success" ? "✓" : "✕"} {status.message}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
