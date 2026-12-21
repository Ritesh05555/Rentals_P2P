import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/home" replace />;

  const onChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(form.email.trim(), form.password);
      navigate("/home", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue renting."
      footer={
        <>
          New to Huba Rentals? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="form">
        {error && <div className="alert alert-error">{error}</div>}

        <label className="field">
          <span>Email</span>
          <input
            className="input"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={onChange}
            required
            autoComplete="email"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <div className="input-group">
            <input
              className="input"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Your password"
              value={form.password}
              onChange={onChange}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="input-toggle"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        <button className="btn btn-primary btn-block" type="submit">
          Log in
        </button>
      </form>
    </AuthLayout>
  );
}