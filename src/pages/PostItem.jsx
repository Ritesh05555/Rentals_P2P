import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import api, { getErrorMessage } from "../api/client";
import { CATEGORIES } from "../utils/constants";
import { formatMoney } from "../utils/format";
import "../styles/post.css";

const MAX_PHOTOS = 8;
const MAX_SIZE = 5 * 1024 * 1024;

const HINTS = {
  electronics: {
    title: "Canon EOS R50 Camera",
    description: "Mirrorless camera with lens, charger and bag. Works perfectly.",
    rate: "2500",
    deposit: "10000",
  },
  car: {
    title: "Maruti Swift 2022",
    description: "Petrol, manual, 5 seats. Fuel not included. Valid insurance and papers.",
    rate: "3000",
    deposit: "20000",
  },
  flat: {
    title: "2 BHK Furnished Flat",
    description: "Fully furnished flat with Wi-Fi, parking and 24x7 water supply.",
    rate: "2000",
    deposit: "5000",
  },
  tools: {
    title: "Bosch Cordless Drill Kit",
    description: "Drill with 2 batteries, charger and a full bit set.",
    rate: "500",
    deposit: "1000",
  },
  sports: {
    title: "Mountain Bike (21 gear)",
    description: "Well maintained bike with helmet. Suitable for adults.",
    rate: "400",
    deposit: "1000",
  },
  events: {
    title: "Party Speaker with Mic",
    description: "300W speaker with two wireless microphones and stand.",
    rate: "1500",
    deposit: "3000",
  },
  other: {
    title: "Item name",
    description: "Describe the item, its condition and what is included.",
    rate: "500",
    deposit: "1000",
  },
};

const toCents = (rupees) => String(Math.round((Number(rupees) || 0) * 100));
const rupees = (value) => formatMoney(Math.round((Number(value) || 0) * 100));

export default function PostItem() {
  const { category } = useParams();
  const navigate = useNavigate();
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const photosRef = useRef([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    rate: "",
    deposit: "",
    weekly: "0",
    monthly: "0",
    buffer: "0",
    city: "",
    country: "India",
  });
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(
    () => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)),
    []
  );

  const meta = CATEGORIES.find((c) => c.value && c.value === category);
  if (!meta) return <Navigate to="/home" replace />;

  const hint = HINTS[category] || HINTS.other;

  const onChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    const problems = [];
    const valid = [];

    incoming.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        problems.push(`${file.name} is not an image`);
      } else if (file.size > MAX_SIZE) {
        problems.push(`${file.name} is larger than 5 MB`);
      } else {
        valid.push(file);
      }
    });

    const room = Math.max(MAX_PHOTOS - photosRef.current.length, 0);
    if (valid.length > room) problems.push(`You can add up to ${MAX_PHOTOS} photos`);

    const next = valid.slice(0, room).map((file) => ({
      id: `${file.name}-${file.size}-${Math.random()}`,
      file,
      url: URL.createObjectURL(file),
    }));

    setPhotos((prev) => [...prev, ...next]);
    setPhotoError(problems.join(". "));
  };

  const onPick = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const removePhoto = (id) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== id);
    });
  };

  const changeCategory = (event) => {
    navigate(`/post/${event.target.value}`, { replace: true });
  };

  const validate = () => {
    const rate = Number(form.rate);
    const deposit = Number(form.deposit || 0);
    const weekly = Number(form.weekly || 0);
    const monthly = Number(form.monthly || 0);
    const buffer = Number(form.buffer || 0);

    if (form.title.trim().length < 3) return "Please enter a title (at least 3 characters)";
    if (form.description.trim().length < 10) return "Please add a description (at least 10 characters)";
    if (!(rate > 0)) return "Enter a price per day greater than ₹0";
    if (deposit < 0) return "Security deposit cannot be negative";
    if (weekly < 0 || weekly > 100) return "Weekly discount must be between 0 and 100";
    if (monthly < 0 || monthly > 100) return "Monthly discount must be between 0 and 100";
    if (!Number.isInteger(buffer) || buffer < 0 || buffer > 30) {
      return "Buffer days must be a whole number between 0 and 30";
    }
    if (photos.length === 0) return "Please add at least one photo";
    return "";
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const problem = validate();
    if (problem) {
      setError(problem);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("description", form.description.trim());
    data.append("category", category);
    data.append("dailyRateCents", toCents(form.rate));
    data.append("securityDepositCents", toCents(form.deposit));
    data.append("weeklyDiscountPercent", String(Number(form.weekly || 0)));
    data.append("monthlyDiscountPercent", String(Number(form.monthly || 0)));
    data.append("bufferDays", String(Number(form.buffer || 0)));
    data.append("city", form.city.trim());
    data.append("country", form.country.trim());
    photos.forEach((p) => data.append("photos", p.file));

    setSubmitting(true);
    try {
      const { data: listing } = await api.post("/listings", data);
      setCreated(listing);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(getErrorMessage(err, "Could not post your item"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  const postAnother = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
    setForm({
      title: "",
      description: "",
      rate: "",
      deposit: "",
      weekly: "0",
      monthly: "0",
      buffer: "0",
      city: "",
      country: "India",
    });
    setCreated(null);
  };

  if (created) {
    return (
      <div className="post-success glass">
        <div className="post-success-check">✓</div>
        <h2>Your item is live!</h2>
        <p className="muted">
          “{created.title}” is now visible to renters in {meta.label}.
        </p>

        {created.photos?.[0]?.url && (
          <img src={created.photos[0].url} alt={created.title} className="post-success-img" />
        )}

        <div className="post-actions">
          <button className="btn btn-ghost" onClick={postAnother}>
            Post another
          </button>
          <Link to={`/product/${created._id}`} className="btn btn-primary">
            View listing
          </Link>
        </div>
      </div>
    );
  }

  const rate = Number(form.rate) || 0;
  const weeklyTotal = rate * 7 * (1 - (Number(form.weekly) || 0) / 100);
  const monthlyTotal = rate * 30 * (1 - (Number(form.monthly) || 0) / 100);

  return (
    <div className="post-page">
      <Link to="/home" className="back-link">
        ← Back to browse
      </Link>

      <div className="post-head">
        <span className="post-head-icon">{meta.icon}</span>
        <div>
          <h1>Post a {meta.label.toLowerCase()} item</h1>
          <p className="muted">Fill in the details and add photos to start earning.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="post-form glass" onSubmit={submit} noValidate>
        <section className="post-section">
          <h3>1. Item details</h3>

          <label className="field">
            <span>Category</span>
            <select className="input" value={category} onChange={changeCategory}>
              {CATEGORIES.filter((c) => c.value).map((c) => (
                <option key={c.value} value={c.value}>
                  {c.icon} {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Title</span>
            <input
              className="input"
              name="title"
              value={form.title}
              onChange={onChange}
              placeholder={`e.g. ${hint.title}`}
              maxLength={80}
              required
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              className="input"
              name="description"
              rows={5}
              value={form.description}
              onChange={onChange}
              placeholder={`e.g. ${hint.description}`}
              required
            />
          </label>
        </section>

        <section className="post-section">
          <h3>2. Pricing (in rupees)</h3>

          <div className="row-2">
            <label className="field">
              <span>Price per day</span>
              <div className="input-prefix">
                <b>₹</b>
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  name="rate"
                  value={form.rate}
                  onChange={onChange}
                  placeholder={hint.rate}
                  required
                />
              </div>
            </label>

            <label className="field">
              <span>Refundable security deposit</span>
              <div className="input-prefix">
                <b>₹</b>
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  name="deposit"
                  value={form.deposit}
                  onChange={onChange}
                  placeholder={hint.deposit}
                />
              </div>
            </label>
          </div>

          <div className="row-3">
            <label className="field">
              <span>Weekly discount (7+ days)</span>
              <div className="input-prefix suffix">
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100"
                  name="weekly"
                  value={form.weekly}
                  onChange={onChange}
                  placeholder="10"
                />
                <b>%</b>
              </div>
            </label>

            <label className="field">
              <span>Monthly discount (30+ days)</span>
              <div className="input-prefix suffix">
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100"
                  name="monthly"
                  value={form.monthly}
                  onChange={onChange}
                  placeholder="20"
                />
                <b>%</b>
              </div>
            </label>

            <label className="field">
              <span>Buffer days between rentals</span>
              <input
                className="input"
                type="number"
                inputMode="numeric"
                min="0"
                max="30"
                name="buffer"
                value={form.buffer}
                onChange={onChange}
                placeholder="1"
              />
            </label>
          </div>

          {rate > 0 && (
            <div className="price-preview">
              <div>
                <small>Per day</small>
                <b>{rupees(rate)}</b>
              </div>
              <div>
                <small>7 days</small>
                <b>{rupees(weeklyTotal)}</b>
              </div>
              <div>
                <small>30 days</small>
                <b>{rupees(monthlyTotal)}</b>
              </div>
            </div>
          )}
        </section>

        <section className="post-section">
          <h3>3. Location</h3>
          <div className="row-2">
            <label className="field">
              <span>City</span>
              <input
                className="input"
                name="city"
                value={form.city}
                onChange={onChange}
                placeholder="Bengaluru"
                autoComplete="address-level2"
              />
            </label>

            <label className="field">
              <span>Country</span>
              <input
                className="input"
                name="country"
                value={form.country}
                onChange={onChange}
                placeholder="India"
                autoComplete="country-name"
              />
            </label>
          </div>
        </section>

        <section className="post-section">
          <h3>4. Photos</h3>

          <div
            className={`dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <div className="dropzone-icon">🖼️</div>
            <p>
              <b>Drag and drop photos here</b>
              <br />
              <span className="muted">
                JPG, PNG or WEBP · up to {MAX_PHOTOS} photos · max 5 MB each
              </span>
            </p>

            <div className="dropzone-buttons">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => galleryRef.current?.click()}
              >
                📁 Choose from device
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => cameraRef.current?.click()}
              >
                📷 Take photo
              </button>
            </div>

            <input
              ref={galleryRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={onPick}
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={onPick}
            />
          </div>

          {photoError && <div className="alert alert-error">{photoError}</div>}

          {photos.length > 0 && (
            <div className="photo-grid">
              {photos.map((photo, index) => (
                <div className="photo-item" key={photo.id}>
                  <img src={photo.url} alt={`Upload ${index + 1}`} />
                  {index === 0 && <span className="photo-cover">Cover</span>}
                  <button
                    type="button"
                    className="photo-remove"
                    onClick={() => removePhoto(photo.id)}
                    aria-label="Remove photo"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="post-submit">
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Posting…" : "Post item"}
          </button>
        </div>
      </form>
    </div>
  );
}