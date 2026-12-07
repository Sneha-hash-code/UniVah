import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Input from "../components/common/Input";
import SocialAuthSection from "../components/auth/SocialAuthSection";
import { getButtonClassName } from "../components/common/buttonStyles";
import { API_URL } from "../config/api";

function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      localStorage.setItem("token", data.token);
      setUser(data.user);

      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-7 sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            UniVah Ruston
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-zinc-900">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600">
            Use Google, your university (.edu) email, or your UniVah password.
          </p>
        </div>

        <SocialAuthSection mode="login" />

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className={getButtonClassName({
              variant: "primary",
              size: "lg",
              fullWidth: true,
              className: "mt-2",
            })}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 border-t border-stone-200 pt-5 text-center text-sm text-zinc-600">
          New to UniVah?{" "}
          <Link
            to="/register"
            className="font-semibold text-navy hover:text-navy-hover"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
