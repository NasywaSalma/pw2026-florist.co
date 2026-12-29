"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { authClient } from "@/lib/auth-client";

// Hanya terima alamat di situs ini, bukan //situs-lain atau /\situs-lain.
function getNextUrl(role) {
  const next = new URLSearchParams(window.location.search).get("callbackURL");
  if (/^\/(?![/\\])/.test(next || "")) return next;
  return role === "admin" ? "/admin/products" : "/";
}

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: authError } = await authClient.signIn.email({
        email: form.email.trim(),
        password: form.password,
        rememberMe,
      });

      if (authError) {
        setError(authError.message || "Login failed. Please try again.");
        return;
      }

      router.push(getNextUrl(data?.user?.role));
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

    const handleGoogle = async () => {
    setError("");
    const { error: authError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: getNextUrl(),
    });
    if (authError) {
      setError(authError.message || "Google sign in is not available.");
    }
  };

  return (
    <div className="wrap auth-page">
      <div className="auth-card card card-pad">
        <Link href="/" className="brand auth-brand">
          <Icon name="logo" /> florist.co
        </Link>

        <div className="auth-heading">
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Sign In</h1>
          <p>Sign in to continue your floral journey with us.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email Address
            <input
              type="email"
              name="email"
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              className="input"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
            />
          </label>

          <div className="auth-options">
            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
            {!loading && <Icon name="arrowRight" />}
          </button>
        </form>

<button
  type="button"
  className="btn btn-outline btn-block mt-3"
  onClick={handleGoogle}
>
  Continue with Google
</button>

        <p className="auth-switch">
          Don&apos;t have an account?{" "}
          <Link href="/register">Create Account</Link>
        </p>
      </div>
    </div>
  );
}
