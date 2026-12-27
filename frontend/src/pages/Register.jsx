import { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";
import API_BASE_URL from "../services/apiConfig";

const API_URL = `${API_BASE_URL}/auth/register`;

function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          password: formData.password,
        }),
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error(
            "This email is already registered. Please sign in or use another email.",
          );
        }

        if (response.status === 400) {
          throw new Error(
            "Please check your details. Make sure your email and password are valid.",
          );
        }

        throw new Error("Registration failed. Please try again.");
      }

      setSuccess(
        "Your account has been created successfully. You can now sign in.",
      );

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="register-page">
      <section className="register-card">
        <Link to="/" className="register-brand">
          RetailHub
        </Link>

        <h1>Create your account</h1>

        <p className="register-subtitle">
          Join RetailHub and make everyday shopping easier.
        </p>

        <form onSubmit={handleSubmit} className="register-form">
          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label htmlFor="phone">Phone number</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleChange}
            maxLength={20}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            maxLength={72}
            required
          />

          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Enter your password again"
            value={formData.confirmPassword}
            onChange={handleChange}
            minLength={8}
            maxLength={72}
            required
          />

          {error && <p className="register-error">{error}</p>}

          {success && <p className="register-success">{success}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {success ? (
          <p className="register-login">
            <Link to="/login">Go to Login</Link>
          </p>
        ) : (
          <p className="register-login">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        )}

        <Link to="/" className="register-home">
          ← Back to shopping
        </Link>
      </section>
    </main>
  );
}

export default Register;
