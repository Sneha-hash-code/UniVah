import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/common/Input";
import SocialAuthSection from "../components/auth/SocialAuthSection";
import { getButtonClassName } from "../components/common/buttonStyles";
import { API_URL } from "../config/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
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

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      navigate("/login");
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
            Create your student account
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600">
            Join with Google, your university (.edu) email, or email and
            password.
          </p>
        </div>

        <SocialAuthSection mode="register" />

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <Input
            label="Full Name"
            name="name"
            placeholder="Alex Johnson"
            value={formData.name}
            onChange={handleChange}
            required
          />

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
            label="Phone"
            type="tel"
            name="phone"
            placeholder="(318) 555-0142"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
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
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 border-t border-stone-200 pt-5 text-center text-sm text-zinc-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-navy hover:text-navy-hover"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Register;
