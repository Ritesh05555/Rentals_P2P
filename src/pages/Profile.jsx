// import { useCallback, useEffect, useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router";
// import api, { getErrorMessage } from "../api/client";
// import { StarInput } from "../components/Stars";
// import { useAuth } from "../context/AuthContext";
// import { PAYMENT_LABEL, STATUS_META, categoryMeta } from "../utils/constants";
// import { formatDate, formatMoney, timeAgo } from "../utils/format";
// import "../styles/profile.css";

// function ReviewBox({ bookingId, label }) {
//   const [open, setOpen] = useState(false);
//   const [rating, setRating] = useState(5);
//   const [comment, setComment] = useState("");
//   const [message, setMessage] = useState("");
//   const [done, setDone] = useState(false);

//   const submit = async () => {
//     setMessage("");
//     try {
//       await api.post("/reviews", { bookingId, rating, comment });
//       setDone(true);
//     } catch (err) {
//       setMessage(getErrorMessage(err));
//     }
//   };

//   if (done) {
//     return <p className="review-done">⭐ Thanks! Your review was submitted.</p>;
//   }

//   if (!open) {
//     return (
//       <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
//         ⭐ {label}
//       </button>
//     );
//   }

//   return (
//     <div className="review-box">
//       <StarInput value={rating} onChange={setRating} />
//       <textarea
//         className="input"
//         rows={3}
//         placeholder="Share your experience…"
//         value={comment}
//         onChange={(event) => setComment(event.target.value)}
//       />
//       {message && <div className="alert alert-error">{message}</div>}
//       <div className="review-actions">
//         <button className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
//           Cancel
//         </button>
//         <button className="btn btn-primary btn-sm" onClick={submit}>
//           Submit review
//         </button>
//       </div>
//     </div>
//   );
// }

// function BookingItem({ booking, role, onRespond, onReturned }) {
//   const status = STATUS_META[booking.status] || { label: booking.status, tone: "info" };
//   const listing = booking.listing || {};
//   const photo = listing.photos?.[0]?.url;
//   const meta = categoryMeta(listing.category);
//   const person = role === "renter" ? booking.owner : booking.renter;
//   const total = (booking.rentalAmountCents || 0) + (booking.depositAmountCents || 0);

//   return (
//     <article className="booking-item glass">
//       <div className="booking-thumb">
//         {photo ? <img src={photo} alt={listing.title} /> : <span>{meta.icon}</span>}
//       </div>

//       <div className="booking-body">
//         <div className="booking-top">
//           {listing._id ? (
//             <Link to={`/product/${listing._id}`} className="booking-title">
//               {listing.title}
//             </Link>
//           ) : (
//             <span className="booking-title">Item removed</span>
//           )}
//           <span className={`status tone-${status.tone}`}>{status.label}</span>
//         </div>

//         <p className="booking-dates">
//           📅 {formatDate(booking.startDate)} → {formatDate(booking.endDate)} ·{" "}
//           {booking.nights} night{booking.nights > 1 ? "s" : ""}
//         </p>

//         <p className="booking-meta">
//           <span>
//             {role === "renter" ? "Owner" : "Renter"}: <b>{person?.fullName || "—"}</b>
//           </span>
//           {person?.phone && <span>📞 {person.phone}</span>}
//         </p>

//         <p className="booking-meta">
//           <span>
//             Total: <b>{formatMoney(total)}</b>
//           </span>
//           <span>
//             {PAYMENT_LABEL[booking.paymentMethod] || booking.paymentMethod}
//           </span>
//         </p>

//         <div className="booking-actions">
//           {role === "owner" && booking.status === "PENDING" && (
//             <>
//               <button
//                 className="btn btn-primary btn-sm"
//                 onClick={() => onRespond(booking._id, "ACCEPT")}
//               >
//                 Accept
//               </button>
//               <button
//                 className="btn btn-danger btn-sm"
//                 onClick={() => onRespond(booking._id, "DECLINE")}
//               >
//                 Decline
//               </button>
//             </>
//           )}

//           {role === "owner" && ["CONFIRMED", "ACTIVE"].includes(booking.status) && (
//             <button
//               className="btn btn-primary btn-sm"
//               onClick={() => onReturned(booking._id)}
//             >
//               Mark as returned
//             </button>
//           )}

//           {booking.status === "COMPLETED" && (
//             <ReviewBox
//               bookingId={booking._id}
//               label={role === "renter" ? "Review the owner" : "Review the renter"}
//             />
//           )}
//         </div>
//       </div>
//     </article>
//   );
// }

// export default function Profile() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [params, setParams] = useSearchParams();
//   const tab = params.get("tab") || "bookings";

//   const [me, setMe] = useState(null);
//   const [data, setData] = useState({ asRenter: [], asOwner: [] });
//   const [notifications, setNotifications] = useState([]);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [badgeCleared, setBadgeCleared] = useState(false);

//   const load = useCallback(async () => {
//     try {
//       const [meRes, bookingsRes, notificationsRes] = await Promise.all([
//         api.get("/auth/me"),
//         api.get("/bookings/mine"),
//         api.get("/notifications"),
//       ]);
//       setMe(meRes.data);
//       setData(bookingsRes.data);
//       setNotifications(notificationsRes.data);
//       setError("");
//     } catch (err) {
//       setError(getErrorMessage(err));
//     }
//   }, []);

//   useEffect(() => {
//     load();
//   }, [load]);

//   const unread = notifications.filter((n) => !n.read).length;
//   const badge = badgeCleared ? 0 : unread;

//   useEffect(() => {
//     if (tab === "notifications" && unread > 0 && !badgeCleared) {
//       api
//         .patch("/notifications/read-all", {}, { silent: true })
//         .then(() => setBadgeCleared(true))
//         .catch(() => {});
//     }
//   }, [tab, unread, badgeCleared]);

//   const respond = async (id, action) => {
//     setNotice("");
//     try {
//       const { data: res } = await api.patch(`/bookings/${id}/response`, { action });
//       setNotice(res.message);
//       await load();
//     } catch (err) {
//       setError(getErrorMessage(err));
//     }
//   };

//   const markReturned = async (id) => {
//     setNotice("");
//     try {
//       const { data: res } = await api.patch(`/bookings/${id}/returned`);
//       setNotice(res.message);
//       await load();
//     } catch (err) {
//       setError(getErrorMessage(err));
//     }
//   };

//   const handleLogout = () => {
//     logout();
//     navigate("/login", { replace: true });
//   };

//   const profile = me || user || {};
//   const pendingRequests = data.asOwner.filter((b) => b.status === "PENDING").length;

//   const tabs = [
//     { key: "bookings", label: "My bookings", count: data.asRenter.length },
//     { key: "requests", label: "Requests", count: pendingRequests },
//     { key: "notifications", label: "Notifications", count: badge },
//   ];

//   return (
//     <>
//       <section className="profile-head glass">
//         <div className="profile-avatar">
//           {(profile.fullName || "U").charAt(0).toUpperCase()}
//         </div>

//         <div className="profile-info">
//           <h1>{profile.fullName}</h1>
//           <p className="muted">✉️ {profile.email}</p>
//           <p className="muted">📞 {profile.phone || "No phone number added"}</p>
//         </div>

//         <button className="btn btn-danger" onClick={handleLogout}>
//           Log out
//         </button>
//       </section>

//       {error && <div className="alert alert-error">{error}</div>}
//       {notice && <div className="alert alert-success">{notice}</div>}

//       <nav className="tabs" role="tablist">
//         {tabs.map((t) => (
//           <button
//             key={t.key}
//             role="tab"
//             aria-selected={tab === t.key}
//             className={tab === t.key ? "active" : ""}
//             onClick={() => setParams({ tab: t.key })}
//           >
//             {t.label}
//             {t.count > 0 && <span className="tab-badge">{t.count}</span>}
//           </button>
//         ))}
//       </nav>

//       {tab === "bookings" && (
//         <section className="list">
//           {data.asRenter.length === 0 && (
//             <div className="empty glass">
//               <div className="empty-icon">🧳</div>
//               <h3>No bookings yet</h3>
//               <p className="muted">Items you rent will show up here.</p>
//               <Link to="/home" className="btn btn-primary">
//                 Browse items
//               </Link>
//             </div>
//           )}
//           {data.asRenter.map((booking) => (
//             <BookingItem key={booking._id} booking={booking} role="renter" />
//           ))}
//         </section>
//       )}

//       {tab === "requests" && (
//         <section className="list">
//           {data.asOwner.length === 0 && (
//             <div className="empty glass">
//               <div className="empty-icon">📬</div>
//               <h3>No requests yet</h3>
//               <p className="muted">
//                 When someone books one of your items, it will appear here.
//               </p>
//             </div>
//           )}
//           {data.asOwner.map((booking) => (
//             <BookingItem
//               key={booking._id}
//               booking={booking}
//               role="owner"
//               onRespond={respond}
//               onReturned={markReturned}
//             />
//           ))}
//         </section>
//       )}

//       {tab === "notifications" && (
//         <section className="list">
//           {notifications.length === 0 && (
//             <div className="empty glass">
//               <div className="empty-icon">🔔</div>
//               <h3>You're all caught up</h3>
//               <p className="muted">New alerts will appear here.</p>
//             </div>
//           )}
//           {notifications.map((n) => (
//             <article key={n._id} className={`notification glass ${n.read ? "" : "unread"}`}>
//               <span className="notification-dot" />
//               <div>
//                 <b>{n.title}</b>
//                 <p className="muted">{n.body}</p>
//                 <small className="muted">{timeAgo(n.createdAt)}</small>
//               </div>
//             </article>
//           ))}
//         </section>
//       )}
//     </>
//   );
// }


import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import api, { getErrorMessage } from "../api/client";
import { StarInput } from "../components/Stars";
import { useAuth } from "../context/AuthContext";
import { PAYMENT_LABEL, STATUS_META, categoryMeta } from "../utils/constants";
import { formatDate, formatMoney, timeAgo } from "../utils/format";
import "../styles/profile.css";

function ReviewBox({ bookingId, label }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const submit = async () => {
    setMessage("");
    try {
      await api.post("/reviews", { bookingId, rating, comment });
      setDone(true);
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  };

  if (done) {
    return <p className="review-done">⭐ Thanks! Your review was submitted.</p>;
  }

  if (!open) {
    return (
      <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
        ⭐ {label}
      </button>
    );
  }

  return (
    <div className="review-box">
      <StarInput value={rating} onChange={setRating} />
      <textarea
        className="input"
        rows={3}
        placeholder="Share your experience…"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      {message && <div className="alert alert-error">{message}</div>}
      <div className="review-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
          Cancel
        </button>
        <button className="btn btn-primary btn-sm" onClick={submit}>
          Submit review
        </button>
      </div>
    </div>
  );
}

function BookingItem({ booking, role, onRespond, onReturned }) {
  const status = STATUS_META[booking.status] || { label: booking.status, tone: "info" };
  const listing = booking.listing || {};
  const photo = listing.photos?.[0]?.url;
  const meta = categoryMeta(listing.category);
  const person = role === "renter" ? booking.owner : booking.renter;
  const total = (booking.rentalAmountCents || 0) + (booking.depositAmountCents || 0);

  return (
    <article className="booking-item glass">
      <div className="booking-thumb">
        {photo ? <img src={photo} alt={listing.title} /> : <span>{meta.icon}</span>}
      </div>

      <div className="booking-body">
        <div className="booking-top">
          {listing._id ? (
            <Link to={`/product/${listing._id}`} className="booking-title">
              {listing.title}
            </Link>
          ) : (
            <span className="booking-title">Item removed</span>
          )}
          <span className={`status tone-${status.tone}`}>{status.label}</span>
        </div>

        <p className="booking-dates">
          📅 {formatDate(booking.startDate)} → {formatDate(booking.endDate)} ·{" "}
          {booking.nights} night{booking.nights > 1 ? "s" : ""}
        </p>

        <p className="booking-meta">
          <span>
            {role === "renter" ? "Owner" : "Renter"}: <b>{person?.fullName || "—"}</b>
          </span>
          {person?.phone && <span>📞 {person.phone}</span>}
        </p>

        <p className="booking-meta">
          <span>
            Total: <b>{formatMoney(total)}</b>
          </span>
          <span>
            {PAYMENT_LABEL[booking.paymentMethod] || booking.paymentMethod}
          </span>
        </p>

        <div className="booking-actions">
          {role === "owner" && booking.status === "PENDING" && (
            <>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onRespond(booking._id, "ACCEPT")}
              >
                Accept
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => onRespond(booking._id, "DECLINE")}
              >
                Decline
              </button>
            </>
          )}

          {role === "owner" && ["CONFIRMED", "ACTIVE"].includes(booking.status) && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onReturned(booking._id)}
            >
              Mark as returned
            </button>
          )}

          {booking.status === "COMPLETED" && (
            <ReviewBox
              bookingId={booking._id}
              label={role === "renter" ? "Review the owner" : "Review the renter"}
            />
          )}
        </div>
      </div>
    </article>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "bookings";

  const [me, setMe] = useState(null);
  const [data, setData] = useState({ asRenter: [], asOwner: [] });
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [badgeCleared, setBadgeCleared] = useState(false);

  const load = useCallback(async () => {
    const [meRes, bookingsRes, notificationsRes] = await Promise.allSettled([
      api.get("/auth/me"),
      api.get("/bookings/mine"),
      api.get("/notifications"),
    ]);

    const errors = [];

    if (meRes.status === "fulfilled") setMe(meRes.value.data);
    else errors.push(getErrorMessage(meRes.reason));

    if (bookingsRes.status === "fulfilled") setData(bookingsRes.value.data);
    else errors.push(getErrorMessage(bookingsRes.reason));

    if (notificationsRes.status === "fulfilled") setNotifications(notificationsRes.value.data);
    else errors.push(getErrorMessage(notificationsRes.reason));

    setError(errors[0] || "");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unread = notifications.filter((n) => !n.read).length;
  const badge = badgeCleared ? 0 : unread;

  useEffect(() => {
    if (tab === "notifications" && unread > 0 && !badgeCleared) {
      api
        .patch("/notifications/read-all", {}, { silent: true })
        .then(() => setBadgeCleared(true))
        .catch(() => {});
    }
  }, [tab, unread, badgeCleared]);

  const respond = async (id, action) => {
    setNotice("");
    try {
      const { data: res } = await api.patch(`/bookings/${id}/response`, { action });
      setNotice(res.message);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const markReturned = async (id) => {
    setNotice("");
    try {
      const { data: res } = await api.patch(`/bookings/${id}/returned`);
      setNotice(res.message);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const profile = me || user || {};
  const pendingRequests = data.asOwner.filter((b) => b.status === "PENDING").length;

  const tabs = [
    { key: "bookings", label: "My bookings", count: data.asRenter.length },
    { key: "requests", label: "Requests", count: pendingRequests },
    { key: "notifications", label: "Notifications", count: badge },
  ];

  return (
    <>
      <section className="profile-head glass">
        <div className="profile-avatar">
          {(profile.fullName || "U").charAt(0).toUpperCase()}
        </div>

        <div className="profile-info">
          <h1>{profile.fullName}</h1>
          <p className="muted">✉️ {profile.email}</p>
          <p className="muted">📞 {profile.phone || "No phone number added"}</p>
        </div>

        <button className="btn btn-danger" onClick={handleLogout}>
          Log out
        </button>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <nav className="tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? "active" : ""}
            onClick={() => setParams({ tab: t.key })}
          >
            {t.label}
            {t.count > 0 && <span className="tab-badge">{t.count}</span>}
          </button>
        ))}
      </nav>

      {tab === "bookings" && (
        <section className="list">
          {data.asRenter.length === 0 && (
            <div className="empty glass">
              <div className="empty-icon">🧳</div>
              <h3>No bookings yet</h3>
              <p className="muted">Items you rent will show up here.</p>
              <Link to="/home" className="btn btn-primary">
                Browse items
              </Link>
            </div>
          )}
          {data.asRenter.map((booking) => (
            <BookingItem key={booking._id} booking={booking} role="renter" />
          ))}
        </section>
      )}

      {tab === "requests" && (
        <section className="list">
          {data.asOwner.length === 0 && (
            <div className="empty glass">
              <div className="empty-icon">📬</div>
              <h3>No requests yet</h3>
              <p className="muted">
                When someone books one of your items, it will appear here.
              </p>
            </div>
          )}
          {data.asOwner.map((booking) => (
            <BookingItem
              key={booking._id}
              booking={booking}
              role="owner"
              onRespond={respond}
              onReturned={markReturned}
            />
          ))}
        </section>
      )}

      {tab === "notifications" && (
        <section className="list">
          {notifications.length === 0 && (
            <div className="empty glass">
              <div className="empty-icon">🔔</div>
              <h3>You're all caught up</h3>
              <p className="muted">New alerts will appear here.</p>
            </div>
          )}
          {notifications.map((n) => (
            <article key={n._id} className={`notification glass ${n.read ? "" : "unread"}`}>
              <span className="notification-dot" />
              <div>
                <b>{n.title}</b>
                <p className="muted">{n.body}</p>
                <small className="muted">{timeAgo(n.createdAt)}</small>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
