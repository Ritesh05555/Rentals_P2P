import { format, formatDistanceToNow } from "date-fns";

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export const formatMoney = (cents = 0) => money.format(cents / 100);

export const parseISODate = (value) => {
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const toISODate = (date) => format(date, "yyyy-MM-dd");

export const formatDate = (value) => format(parseISODate(value), "dd MMM yyyy");

export const timeAgo = (value) =>
  formatDistanceToNow(new Date(value), { addSuffix: true });

export const firstName = (name = "") => name.trim().split(/\s+/)[0] || "there";