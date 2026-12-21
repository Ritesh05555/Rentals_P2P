import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";

export default function Signup() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");

  if (user) return <Navigate to="/home" replace />;

  const onChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }
    if (form.password !== form.confirm) {
      return setError("Passwords do not match");
    }

    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      navigate("/home", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Signup failed"));
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Huba Rentals in under a minute."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="form">
        {error && <div className="alert alert-error">{error}</div>}

        <label className="field">
          <span>Full name</span>
          <input
            className="input"
            name="fullName"
            placeholder="Rahul Sharma"
            value={form.fullName}
            onChange={onChange}
            required
            autoComplete="name"
          />
        </label>

        <div className="row-2">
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
            <span>Phone</span>
            <input
              className="input"
              type="tel"
              name="phone"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={onChange}
              required
              autoComplete="tel"
            />
          </label>
        </div>

        <div className="row-2">
          <label className="field">
            <span>Password</span>
            <input
              className="input"
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={onChange}
              required
              autoComplete="new-password"
            />
          </label>

          <label className="field">
            <span>Confirm password</span>
            <input
              className="input"
              type="password"
              name="confirm"
              placeholder="Repeat password"
              value={form.confirm}
              onChange={onChange}
              required
              autoComplete="new-password"
            />
          </label>
        </div>

        <button className="btn btn-primary btn-block" type="submit">
          Create account
        </button>
      </form>
    </AuthLayout>
  );
}