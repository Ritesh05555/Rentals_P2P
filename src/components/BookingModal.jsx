import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { DayPicker } from "react-day-picker";
import { differenceInCalendarDays } from "date-fns";
import "react-day-picker/style.css";
import api, { getErrorMessage } from "../api/client";
import { formatDate, formatMoney, parseISODate, toISODate } from "../utils/format";
import "../styles/booking.css";

const METHODS = [
  {
    value: "PAY_NOW",
    icon: "💳",
    title: "Pay now",
    text: "Pay online instantly and skip the wait at pickup.",
  },
  {
    value: "COD",
    icon: "🤝",
    title: "Pay on pickup (COD)",
    text: "Pay in cash when you collect the item.",
  },
];

export default function BookingModal({ listing, onClose, onBooked }) {
  const navigate = useNavigate();
  const [step, setStep] = useState("dates");
  const [range, setRange] = useState();
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState("");
  const [method, setMethod] = useState("COD");
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState(null);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const bookedDates = useMemo(
    () => (listing.bookedDates || []).map(parseISODate),
    [listing.bookedDates]
  );

  const nights =
    range?.from && range?.to ? differenceInCalendarDays(range.to, range.from) : 0;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    setPreview(null);
    setPreviewError("");
    if (!range?.from || !range?.to || nights < 1) return;

    let cancelled = false;

    (async () => {
      try {
        const { data } = await api.post("/bookings/preview", {
          listingId: listing._id,
          startDate: toISODate(range.from),
          endDate: toISODate(range.to),
        });
        if (!cancelled) setPreview(data.pricing);
      } catch (error) {
        if (!cancelled) setPreviewError(getErrorMessage(error));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [range, nights, listing._id]);

  const total = preview
    ? preview.rentalSubtotalCents + preview.securityDepositCents
    : 0;

  const confirm = async () => {
    setSubmitError("");
    try {
      const { data } = await api.post("/bookings", {
        listingId: listing._id,
        startDate: toISODate(range.from),
        endDate: toISODate(range.to),
        paymentMethod: method,
      });
      setResult(data.booking);
      setStep("done");
      onBooked?.();
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal glass"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {step !== "done" && (
          <ol className="steps">
            <li className={step === "dates" ? "on" : "done"}>1 · Dates</li>
            <li className={step === "payment" ? "on" : ""}>2 · Payment</li>
          </ol>
        )}

        {step === "dates" && (
          <>
            <h2>Select your dates</h2>
            <p className="muted">
              {listing.title} · {formatMoney(listing.dailyRateCents)} / day
            </p>

            <div className="calendar-wrap">
              <DayPicker
                mode="range"
                selected={range}
                onSelect={setRange}
                disabled={[{ before: today }, ...bookedDates]}
                excludeDisabled
                defaultMonth={today}
              />
            </div>

            <div className="legend">
              <span><i className="dot dot-selected" /> Selected</span>
              <span><i className="dot dot-booked" /> Unavailable</span>
            </div>

            {range?.from && !range?.to && (
              <p className="hint">Now pick your return date.</p>
            )}
            {previewError && <div className="alert alert-error">{previewError}</div>}

            {preview && (
              <div className="summary">
                <div>
                  <span>
                    {formatDate(toISODate(range.from))} → {formatDate(toISODate(range.to))}
                  </span>
                  <b>{preview.nights} night{preview.nights > 1 ? "s" : ""}</b>
                </div>
                <div>
                  <span>Rental</span>
                  <b>{formatMoney(preview.grossRentalCents)}</b>
                </div>
                {preview.discountCents > 0 && (
                  <div className="discount">
                    <span>Long rental discount ({preview.discountPercent}%)</span>
                    <b>− {formatMoney(preview.discountCents)}</b>
                  </div>
                )}
                <div>
                  <span>Refundable security deposit</span>
                  <b>{formatMoney(preview.securityDepositCents)}</b>
                </div>
                <div className="total">
                  <span>Total</span>
                  <b>{formatMoney(total)}</b>
                </div>
              </div>
            )}

            <button
              className="btn btn-primary btn-block"
              disabled={!preview}
              onClick={() => setStep("payment")}
            >
              Continue to payment
            </button>
          </>
        )}

        {step === "payment" && preview && (
          <>
            <h2>Choose payment</h2>
            <p className="muted">
              {listing.title} · {preview.nights} night{preview.nights > 1 ? "s" : ""}
            </p>

            <div className="methods">
              {METHODS.map((m) => (
                <button
                  type="button"
                  key={m.value}
                  className={`method ${method === m.value ? "selected" : ""}`}
                  onClick={() => setMethod(m.value)}
                >
                  <span className="method-icon">{m.icon}</span>
                  <span>
                    <b>{m.title}</b>
                    <small>{m.text}</small>
                  </span>
                  <span className="radio" />
                </button>
              ))}
            </div>

            <div className="summary">
              <div>
                <span>Rental</span>
                <b>{formatMoney(preview.rentalSubtotalCents)}</b>
              </div>
              <div>
                <span>Refundable deposit</span>
                <b>{formatMoney(preview.securityDepositCents)}</b>
              </div>
              <div className="total">
                <span>{method === "COD" ? "To pay at pickup" : "To pay now"}</span>
                <b>{formatMoney(total)}</b>
              </div>
            </div>

            {submitError && <div className="alert alert-error">{submitError}</div>}

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setStep("dates")}>
                Back
              </button>
              <button className="btn btn-primary" onClick={confirm}>
                {method === "COD" ? "Confirm booking" : `Pay ${formatMoney(total)}`}
              </button>
            </div>
          </>
        )}

        {step === "done" && (
          <div className="done">
            <div className="done-check">✓</div>
            <h2>Booking requested!</h2>
            <p className="muted">
              The owner will review your request. You can follow it in your
              profile.
            </p>
            <p className="done-ref">Ref: {result?._id?.slice(-8).toUpperCase()}</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={onClose}>
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => navigate("/profile?tab=bookings")}
              >
                View my bookings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}