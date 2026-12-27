import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

import API_BASE_URL from "../services/apiConfig";

const API_URL = `${API_BASE_URL}/auth/login`;

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Invalid email or password.");
        }

        if (response.status === 403) {
          throw new Error("Your account is disabled.");
        }

        throw new Error(data.message || "Login failed. Please try again.");
      }

      if (!data.accessToken) {
        throw new Error("The server did not return an access token.");
      }

      if (!["CUSTOMER", "ADMIN"].includes(data.role)) {
        throw new Error("Invalid account role.");
      }

      // Save authentication information.
      sessionStorage.setItem("retailhub_access_token", data.accessToken);

      sessionStorage.setItem(
        "retailhub_user",
        JSON.stringify({
          userId: data.userId,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
        }),
      );

      // Redirect according to account role.
      if (data.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          "Unable to connect to the backend. Please check whether the server is running.",
        );
      } else {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Link to="/" className="login-brand">
          RetailHub
        </Link>

        <h1>Welcome back!</h1>

        <p className="login-subtitle">Sign in to continue with RetailHub.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">Email address</label>

          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="login-register">
          Don't have an account? <Link to="/register">Create account</Link>
        </p>

        <Link to="/" className="login-home">
          ← Back to shopping
        </Link>
      </section>
    </main>
  );
}

export default Login;
