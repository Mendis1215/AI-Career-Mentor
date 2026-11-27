export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function formatNumber(num) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return "0";
  return Number(num).toLocaleString();
}

export function capitalize(str) {
  if (!str) return "";
  return String(str)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getInitials(nameOrUser) {
  if (!nameOrUser) return "U";
  if (typeof nameOrUser === "string") {
    const parts = nameOrUser.trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "U";
  }
  const first = nameOrUser.firstName?.[0] || "";
  const last = nameOrUser.lastName?.[0] || "";
  if (first || last) return `${first}${last}`.toUpperCase();
  if (nameOrUser.fullName) return getInitials(nameOrUser.fullName);
  return (nameOrUser.email?.[0] || "U").toUpperCase();
}

export function getDisplayName(user) {
  if (!user) return "Student";
  if (user.fullName) return user.fullName;
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full || user.email || "User";
}

export function extractArray(payload, keys = []) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
}
