export default function Loader() {
  return (
    <div className="loader-overlay" role="status" aria-live="polite">
      <div className="loader-box">
        <div className="loader-ring">
          <span />
          <b>H</b>
        </div>
        <p>Loading…</p>
      </div>
    </div>
  );
}