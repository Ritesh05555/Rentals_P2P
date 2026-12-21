import { Link } from "react-router";
import { categoryMeta } from "../utils/constants";
import { formatMoney } from "../utils/format";

export default function ProductCard({ listing }) {
  const meta = categoryMeta(listing.category);
  const photo = listing.photos?.[0]?.url;

  return (
    <Link to={`/product/${listing._id}`} className="product-card">
      <div className="product-media">
        {photo ? (
          <img src={photo} alt={listing.title} loading="lazy" />
        ) : (
          <div className="product-placeholder">{meta.icon}</div>
        )}
        <span className="product-badge">
          {meta.icon} {meta.label}
        </span>
      </div>

      <div className="product-body">
        <h3>{listing.title}</h3>
        <p className="muted product-location">
          📍 {listing.city || "Location not set"}
        </p>

        <div className="product-foot">
          <span className="product-price">
            {formatMoney(listing.dailyRateCents)}
            <small> / day</small>
          </span>
          <span className="product-owner">{listing.owner?.fullName}</span>
        </div>
      </div>
    </Link>
  );
}