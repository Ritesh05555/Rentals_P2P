// import { useEffect, useRef, useState } from "react";
// import { Link, useNavigate, useSearchParams } from "react-router";
// import { useAuth } from "../context/AuthContext";
// import { CATEGORIES, categoryMeta } from "../utils/constants";
// import "../styles/navbar.css";

// export default function Navbar() {
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const [params] = useSearchParams();

//   const activeCategory = params.get("category") || "";
//   const [query, setQuery] = useState(params.get("q") || "");
//   const [open, setOpen] = useState(false);
//   const timer = useRef(null);
//   const menuRef = useRef(null);

//   useEffect(() => {
//     const onClick = (event) => {
//       if (menuRef.current && !menuRef.current.contains(event.target)) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", onClick);
//     return () => document.removeEventListener("mousedown", onClick);
//   }, []);

//   useEffect(() => () => clearTimeout(timer.current), []);

//   const go = (nextQuery, nextCategory) => {
//     const search = new URLSearchParams();
//     if (nextCategory) search.set("category", nextCategory);
//     if (nextQuery.trim()) search.set("q", nextQuery.trim());
//     const text = search.toString();
//     navigate({ pathname: "/home", search: text ? `?${text}` : "" });
//   };

//   const onType = (event) => {
//     const value = event.target.value;
//     setQuery(value);
//     clearTimeout(timer.current);
//     timer.current = setTimeout(() => go(value, activeCategory), 450);
//   };

//   const onSubmit = (event) => {
//     event.preventDefault();
//     clearTimeout(timer.current);
//     go(query, activeCategory);
//   };

//   const clearSearch = () => {
//     setQuery("");
//     clearTimeout(timer.current);
//     go("", activeCategory);
//   };

//   const pickCategory = (value) => {
//     setOpen(false);
//     go(query, value);
//   };

//   const current = categoryMeta(activeCategory);

//   return (
//     <header className="navbar">
//       <div className="container nav-inner">
//         <Link to="/home" className="brand">
//           <span className="brand-mark">H</span>
//           <span className="brand-name">Huba Rentals</span>
//         </Link>

//         <div className="cat-wrap" ref={menuRef}>
//           <button
//             type="button"
//             className={`cat-btn ${open ? "open" : ""}`}
//             onClick={() => setOpen((v) => !v)}
//             aria-expanded={open}
//           >
//             <span>{activeCategory ? current.icon : "🗂️"}</span>
//             <span>{activeCategory ? current.label : "Categories"}</span>
//             <span className="chevron">▾</span>
//           </button>

//           {open && (
//             <ul className="cat-menu glass">
//               {CATEGORIES.map((c) => (
//                 <li key={c.value || "all"}>
//                   <button
//                     type="button"
//                     className={c.value === activeCategory ? "active" : ""}
//                     onClick={() => pickCategory(c.value)}
//                   >
//                     <span className="cat-icon">{c.icon}</span>
//                     {c.label}
//                   </button>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>

//         <div className="nav-right">
//           <form className="search-form" onSubmit={onSubmit} role="search">
//             <span className="search-icon">🔍</span>
//             <input
//               type="text"
//               value={query}
//               onChange={onType}
//               placeholder="Search iPhone, camera…"
//               aria-label="Search items"
//             />
//             {query && (
//               <button type="button" className="search-clear" onClick={clearSearch}>
//                 ✕
//               </button>
//             )}
//           </form>

//           <Link to="/profile" className="avatar" title="My profile">
//             {(user?.fullName || "U").charAt(0).toUpperCase()}
//           </Link>
//         </div>
//       </div>
//     </header>
//   );
// }


import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../utils/constants";
import "../styles/navbar.css";

const POST_CATEGORIES = CATEGORIES.filter((c) => c.value);

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const activeCategory = params.get("category") || "";
  const [query, setQuery] = useState(params.get("q") || "");
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const go = (nextQuery, nextCategory) => {
    const search = new URLSearchParams();
    if (nextCategory) search.set("category", nextCategory);
    if (nextQuery.trim()) search.set("q", nextQuery.trim());
    const text = search.toString();
    navigate({ pathname: "/home", search: text ? `?${text}` : "" });
  };

  const onType = (event) => {
    const value = event.target.value;
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(value, activeCategory), 450);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    clearTimeout(timer.current);
    go(query, activeCategory);
  };

  const clearSearch = () => {
    setQuery("");
    clearTimeout(timer.current);
    go("", activeCategory);
  };

  const pickPostCategory = (value) => {
    setOpen(false);
    navigate(`/post/${value}`);
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/home" className="brand">
          <span className="brand-mark">H</span>
          <span className="brand-name">Huba Rentals</span>
        </Link>

        <div className="cat-wrap" ref={menuRef}>
          <button
            type="button"
            className={`cat-btn post-btn ${open ? "open" : ""}`}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            <span>➕</span>
            <span>Post item</span>
            <span className="chevron">▾</span>
          </button>

          {open && (
            <ul className="cat-menu glass">
              <li className="cat-menu-title">What are you posting?</li>
              {POST_CATEGORIES.map((c) => (
                <li key={c.value}>
                  <button type="button" onClick={() => pickPostCategory(c.value)}>
                    <span className="cat-icon">{c.icon}</span>
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="nav-right">
          <form className="search-form" onSubmit={onSubmit} role="search">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              value={query}
              onChange={onType}
              placeholder="Search iPhone, camera…"
              aria-label="Search items"
            />
            {query && (
              <button type="button" className="search-clear" onClick={clearSearch}>
                ✕
              </button>
            )}
          </form>

          <Link to="/profile" className="avatar" title="My profile">
            {(user?.fullName || "U").charAt(0).toUpperCase()}
          </Link>
        </div>
      </div>
    </header>
  );
}