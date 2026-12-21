export const CATEGORIES = [
  { value: "", label: "All items", icon: "✨" },
  { value: "electronics", label: "Electronics", icon: "📱" },
  { value: "car", label: "Cars", icon: "🚗" },
  { value: "flat", label: "Flats", icon: "🏢" },
  { value: "tools", label: "Tools", icon: "🛠️" },
  { value: "sports", label: "Sports", icon: "⚽" },
  { value: "events", label: "Events", icon: "🎉" },
  { value: "other", label: "Other", icon: "📦" },
];

export const categoryMeta = (value) =>
  CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1];

export const STATUS_META = {
  PENDING: { label: "Pending", tone: "warn" },
  CONFIRMED: { label: "Confirmed", tone: "info" },
  ACTIVE: { label: "Approved", tone: "success" },
  RETURN_PENDING: { label: "Return pending", tone: "info" },
  COMPLETED: { label: "Completed", tone: "purple" },
  DECLINED: { label: "Declined", tone: "danger" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  DISPUTED: { label: "Disputed", tone: "orange" },
};

export const PAYMENT_LABEL = {
  COD: "Pay on pickup",
  PAY_NOW: "Paid online",
  STRIPE: "Card (Stripe)",
};