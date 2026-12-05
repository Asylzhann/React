// Show "—" for a missing value
export const show = (value) => (value === undefined || value === null || value === "" ? "—" : value);

// "2026-08-12" becomes "12 Aug 2026"
export const formatDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

// A time in milliseconds becomes "12 Aug 2026, 14:30"
export const formatDateTime = (ms) =>
  ms ? new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

// Today as "2026-08-12" (local time)
export const todayIso = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Days from `fromIso` to `toIso` (negative when `toIso` is earlier)
export const daysBetween = (fromIso, toIso) => Math.round((new Date(`${toIso}T00:00:00`) - new Date(`${fromIso}T00:00:00`)) / 86400000);
