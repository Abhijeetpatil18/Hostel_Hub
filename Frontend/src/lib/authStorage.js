const AUTH_STORAGE_KEY = "hostel_auth";

const normalizeRole = (role) => String(role || "").trim().toLowerCase();

const decodeJwtPayload = (token) => {
  try {
    const [, payload] = String(token || "").split(".");
    if (!payload) return {};

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );

    return JSON.parse(window.atob(padded));
  } catch {
    return {};
  }
};

export const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed?.token) return null;

    return {
      token: parsed.token,
      user: {
        id: parsed.user?.id || "",
        name: parsed.user?.name || "",
        email: parsed.user?.email || "",
        role: normalizeRole(parsed.user?.role),
      },
    };
  } catch {
    return null;
  }
};

export const persistAuth = (payload) => {
  const token = payload?.token || "";
  const decoded = decodeJwtPayload(token);

  const authState = {
    token,
    user: {
      id: payload?.id || payload?.user?.id || decoded.id || "",
      name: payload?.name || payload?.user?.name || "",
      email: payload?.email || payload?.user?.email || decoded.email || "",
      role: normalizeRole(
        payload?.role || payload?.user?.role || decoded.role || "",
      ),
    },
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
  return authState;
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getStoredToken = () => getStoredAuth()?.token || "";
