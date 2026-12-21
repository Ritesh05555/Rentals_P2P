// import { useEffect, useState } from "react";
// import { Link, useSearchParams } from "react-router";
// import api, { getErrorMessage } from "../api/client";
// import ProductCard from "../components/ProductCard";
// import { useAuth } from "../context/AuthContext";
// import { CATEGORIES, categoryMeta } from "../utils/constants";
// import { firstName } from "../utils/format";
// import "../styles/home.css";

// export default function Home() {
//   const { user } = useAuth();
//   const [params] = useSearchParams();
//   const category = params.get("category") || "";
//   const q = params.get("q") || "";

//   const [listings, setListings] = useState([]);
//   const [error, setError] = useState("");
//   const [loaded, setLoaded] = useState(false);
//   const [searching, setSearching] = useState(false);

//   const [showWelcome, setShowWelcome] = useState(
//     () => sessionStorage.getItem("huba_welcome") === "1"
//   );

//   useEffect(() => {
//     if (!showWelcome) return;
//     sessionStorage.removeItem("huba_welcome");
//     const timer = setTimeout(() => setShowWelcome(false), 2000);
//     return () => clearTimeout(timer);
//   }, [showWelcome]);

//   useEffect(() => {
//     let cancelled = false;
//     setSearching(true);

//     (async () => {
//       try {
//         const { data } = await api.get("/listings", {
//           params: { category: category || undefined, q: q || undefined },
//           silent: Boolean(q),
//         });
//         if (!cancelled) {
//           setListings(data);
//           setError("");
//         }
//       } catch (err) {
//         if (!cancelled) setError(getErrorMessage(err, "Could not load items"));
//       } finally {
//         if (!cancelled) {
//           setLoaded(true);
//           setSearching(false);
//         }
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [category, q]);

//   const meta = categoryMeta(category);
//   const hasFilters = Boolean(category || q);

//   const heading = q
//     ? `Results for “${q}”`
//     : category
//     ? `${meta.icon} ${meta.label}`
//     : "Available near you";

//   return (
//     <>
//       {showWelcome && (
//         <div className="welcome" role="status">
//           <div className="welcome-card">
//             <div className="wave">👋</div>
//             <p>Welcome back,</p>
//             <h1 className="gradient-text">{firstName(user?.fullName)}</h1>
//           </div>
//         </div>
//       )}

//       {!hasFilters && (
//         <section className="hero glass">
//           <div className="hero-text">
//             <span className="hero-pill">✨ Peer-to-peer rentals</span>
//             <h1>
//               Find it. Rent it.
//               <br />
//               <span className="gradient-text">Return it.</span>
//             </h1>
//             <p className="muted">
//               Browse cameras, cars, flats, tools and more from people around you.
//             </p>
//           </div>

//           <div className="hero-chips">
//             {CATEGORIES.filter((c) => c.value).map((c) => (
//               <Link key={c.value} to={`/home?category=${c.value}`} className="hero-chip">
//                 <span>{c.icon}</span>
//                 {c.label}
//               </Link>
//             ))}
//           </div>
//         </section>
//       )}

//       <section className="section-head">
//         <div>
//           <h2>{heading}</h2>
//           <p className="muted">
//             {loaded
//               ? `${listings.length} item${listings.length === 1 ? "" : "s"} found`
//               : "Loading items…"}
//           </p>
//         </div>
//         {searching && q && <span className="inline-loader" aria-label="Searching" />}
//       </section>

//       {error && <div className="alert alert-error">{error}</div>}

//       {loaded && !error && listings.length === 0 && (
//         <div className="empty glass">
//           <div className="empty-icon">🔎</div>
//           <h3>Nothing found</h3>
//           <p className="muted">
//             Try a different search or pick another category.
//           </p>
//           {hasFilters && (
//             <Link to="/home" className="btn btn-primary">
//               Show all items
//             </Link>
//           )}
//         </div>
//       )}

//       <div className="product-grid">
//         {listings.map((listing) => (
//           <ProductCard key={listing._id} listing={listing} />
//         ))}
//       </div>
//     </>
//   );
// }

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import api, { getErrorMessage } from "../api/client";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, categoryMeta } from "../utils/constants";
import { firstName } from "../utils/format";
import "../styles/home.css";

export default function Home() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const category = params.get("category") || "";
  const q = params.get("q") || "";

  const [listings, setListings] = useState([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [searching, setSearching] = useState(false);

  const [showWelcome, setShowWelcome] = useState(
    () => sessionStorage.getItem("huba_welcome") === "1"
  );

  useEffect(() => {
    if (!showWelcome) return;
    sessionStorage.removeItem("huba_welcome");
    const timer = setTimeout(() => setShowWelcome(false), 2000);
    return () => clearTimeout(timer);
  }, [showWelcome]);

  useEffect(() => {
    let cancelled = false;
    setSearching(true);

    (async () => {
      try {
        const { data } = await api.get("/listings", {
          params: { category: category || undefined, q: q || undefined },
          silent: Boolean(q),
        });
        if (!cancelled) {
          setListings(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Could not load items"));
      } finally {
        if (!cancelled) {
          setLoaded(true);
          setSearching(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [category, q]);

  const meta = categoryMeta(category);
  const hasFilters = Boolean(category || q);

  const heading = q
    ? `Results for “${q}”`
    : category
    ? `${meta.icon} ${meta.label}`
    : "Available near you";

  return (
    <>
      {showWelcome && (
        <div className="welcome" role="status">
          <div className="welcome-card">
            <div className="wave">👋</div>
            <p>Welcome back,</p>
            <h1 className="gradient-text">{firstName(user?.fullName)}</h1>
          </div>
        </div>
      )}

      {!hasFilters && (
        <section className="hero glass">
          <div className="hero-text">
            <span className="hero-pill">✨ Peer-to-peer rentals</span>
            <h1>
              Find it. Rent it.
              <br />
              <span className="gradient-text">Return it.</span>
            </h1>
            <p className="muted">
              Browse cameras, cars, flats, tools and more from people around you.
            </p>
          </div>

          <div className="hero-chips">
            {CATEGORIES.filter((c) => c.value).map((c) => (
              <Link key={c.value} to={`/home?category=${c.value}`} className="hero-chip">
                <span>{c.icon}</span>
                {c.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {hasFilters && (
        <div className="filter-strip">
          {CATEGORIES.map((c) => (
            <Link
              key={c.value || "all"}
              to={c.value ? `/home?category=${c.value}` : "/home"}
              className={`filter-chip ${c.value === category ? "active" : ""}`}
            >
              <span>{c.icon}</span>
              {c.label}
            </Link>
          ))}
        </div>
      )}

      <section className="section-head">
        <div>
          <h2>{heading}</h2>
          <p className="muted">
            {loaded
              ? `${listings.length} item${listings.length === 1 ? "" : "s"} found`
              : "Loading items…"}
          </p>
        </div>
        {searching && q && <span className="inline-loader" aria-label="Searching" />}
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loaded && !error && listings.length === 0 && (
        <div className="empty glass">
          <div className="empty-icon">🔎</div>
          <h3>Nothing found</h3>
          <p className="muted">
            Try a different search or pick another category.
          </p>
          {hasFilters && (
            <Link to="/home" className="btn btn-primary">
              Show all items
            </Link>
          )}
        </div>
      )}

      <div className="product-grid">
        {listings.map((listing) => (
          <ProductCard key={listing._id} listing={listing} />
        ))}
      </div>
    </>
  );
}