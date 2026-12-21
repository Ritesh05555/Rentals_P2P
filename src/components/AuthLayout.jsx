import "../styles/auth.css";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-mark">H</span>
          <span className="brand-name">Huba Rentals</span>
        </div>

        <h1>
          Rent anything.
          <br />
          <span className="gradient-text">From anyone.</span>
        </h1>
        <p>
          Cameras, cars, flats, tools and more, shared between people near you.
        </p>

        <ul className="auth-points">
          <li>📅 Real-time availability calendar</li>
          <li>🔒 Safe bookings with refundable deposits</li>
          <li>⭐ Honest reviews from both sides</li>
        </ul>

        <div className="auth-orb orb-a" />
        <div className="auth-orb orb-b" />
      </section>

      <section className="auth-panel">
        <div className="auth-card glass">
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </section>
    </div>
  );
}