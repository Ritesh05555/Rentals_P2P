import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import api, { getErrorMessage } from "../api/client";
import BookingModal from "../components/BookingModal";
import { Stars } from "../components/Stars";
import { useAuth } from "../context/AuthContext";
import { categoryMeta } from "../utils/constants";
import { formatMoney, timeAgo } from "../utils/format";
import "../styles/product.css";

const photoUrl = (photo) => (typeof photo === "string" ? photo : photo?.url);

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(false);

  const load = useCallback(async () => {
    try {
      const [listingRes, reviewsRes] = await Promise.all([
        api.get(`/listings/${id}`),
        api.get(`/listings/${id}/reviews`),
      ]);
      setListing(listingRes.data);
      setReviews(reviewsRes.data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Could not load this item"));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const average = useMemo(() => {
    if (!reviews.length) return null;
    const sum = reviews.reduce((total, r) => total + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  if (error) {
    return (
      <>
        <Link to="/home" className="back-link">
          ← Back to browse
        </Link>
        <div className="alert alert-error">{error}</div>
      </>
    );
  }

  if (!listing) return null;

  const photos = (listing.photos || []).map(photoUrl).filter(Boolean);
  const meta = categoryMeta(listing.category);
  const owner = listing.owner || {};
  const isOwner = Boolean(owner._id) && owner._id === user?.id;

  return (
    <>
      <Link to="/home" className="back-link">
        ← Back to browse
      </Link>

      <div className="detail">
        <div className="detail-main">
          <div className="gallery glass">
            <div className="gallery-main">
              {photos.length ? (
                <img src={photos[active]} alt={listing.title} />
              ) : (
                <div className="gallery-placeholder">{meta.icon}</div>
              )}
            </div>

            {photos.length > 1 && (
              <div className="thumbs">
                {photos.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    className={i === active ? "active" : ""}
                    onClick={() => setActive(i)}
                    aria-label={`Photo ${i + 1}`}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="info glass">
            <div className="info-top">
              <span className="chip chip-cat">
                {meta.icon} {meta.label}
              </span>
              {average && (
                <span className="rating-pill">
                  <Stars value={Number(average)} /> {average} ({reviews.length})
                </span>
              )}
            </div>

            <h1>{listing.title}</h1>
            <p className="muted">
              📍{" "}
              {[listing.city, listing.country].filter(Boolean).join(", ") ||
                "Location not set"}
            </p>

            <h3>About this item</h3>
            <p className="description">{listing.description}</p>

            <div className="chips">
              {listing.weeklyDiscountPercent > 0 && (
                <span className="chip">
                  🏷️ {listing.weeklyDiscountPercent}% off weekly rentals
                </span>
              )}
              {listing.monthlyDiscountPercent > 0 && (
                <span className="chip">
                  🏷️ {listing.monthlyDiscountPercent}% off monthly rentals
                </span>
              )}
              {listing.bufferDays > 0 && (
                <span className="chip">
                  ⏳ {listing.bufferDays}-day buffer between rentals
                </span>
              )}
              {listing.requiresIdentityVerification && (
                <span className="chip">🪪 ID verification required</span>
              )}
            </div>
          </div>

          <div className="reviews glass">
            <h3>
              Reviews <span className="muted">({reviews.length})</span>
            </h3>

            {reviews.length === 0 && (
              <p className="muted">No reviews yet. Be the first to rent this item.</p>
            )}

            {reviews.map((review) => (
              <article key={review._id} className="review">
                <div className="review-head">
                  <span className="review-avatar">
                    {(review.reviewer?.fullName || "U").charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <b>{review.reviewer?.fullName || "User"}</b>
                    <small className="muted">{timeAgo(review.createdAt)}</small>
                  </div>
                  <Stars value={review.rating} />
                </div>
                {review.comment && <p>{review.comment}</p>}
              </article>
            ))}
          </div>
        </div>

        <aside className="detail-side">
          <div className="book-card glass">
            <div className="price">
              {formatMoney(listing.dailyRateCents)}
              <small> / day</small>
            </div>

            <ul className="price-list">
              <li>
                <span>Security deposit</span>
                <b>{formatMoney(listing.securityDepositCents)}</b>
              </li>
              <li>
                <span>Deposit refund</span>
                <b>After return</b>
              </li>
            </ul>

            <button
              className="btn btn-primary btn-block"
              onClick={() => setBooking(true)}
              disabled={isOwner}
            >
              {isOwner ? "This is your listing" : "Book now"}
            </button>
          </div>

          <div className="owner-card glass">
            <h3>Owner details</h3>
            <div className="owner-row">
              <span className="owner-avatar">
                {(owner.fullName || "O").charAt(0).toUpperCase()}
              </span>
              <div>
                <b>{owner.fullName || "Owner"}</b>
                <small className="muted">Item owner</small>
              </div>
            </div>

            <div className="owner-phone">
              <span>📞</span>
              {owner.phone ? (
                <a href={`tel:${owner.phone}`}>{owner.phone}</a>
              ) : (
                <span className="muted">Phone not provided</span>
              )}
            </div>
          </div>
        </aside>
      </div>

      {booking && (
        <BookingModal
          listing={listing}
          onClose={() => setBooking(false)}
          onBooked={load}
        />
      )}
    </>
  );
}