import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import "../styles/splash.css";

export default function Splash() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) sessionStorage.setItem("huba_welcome", "1");

    const timer = setTimeout(() => {
      navigate(user ? "/home" : "/login", { replace: true });
    }, 2600);

    return () => clearTimeout(timer);
  }, [navigate, user]);

  return (
    <div className="splash">
      <div className="splash-glow glow-1" />
      <div className="splash-glow glow-2" />

      <div className="splash-content">
        <div className="splash-logo">H</div>
        <h1 className="splash-title" aria-label="Huba Rentals">
          {"Huba Rentals".split("").map((char, i) => (
            <span key={i} style={{ animationDelay: `${0.5 + i * 0.06}s` }}>
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h1>
        <p className="splash-tagline">Rent anything. From anyone.</p>
        <div className="splash-bar">
          <div />
        </div>
      </div>
    </div>
  );
}