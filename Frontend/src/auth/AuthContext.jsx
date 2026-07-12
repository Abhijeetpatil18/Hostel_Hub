import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { clearStoredAuth, getStoredAuth, persistAuth } from "../lib/authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getStoredAuth());

  useEffect(() => {
    const handleExpired = () => {
      clearStoredAuth();
      setAuth(null);
    };

    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const value = useMemo(
    () => ({
      token: auth?.token || "",
      user: auth?.user || null,
      isAuthenticated: Boolean(auth?.token),
      login: (payload) => {
        const nextAuth = persistAuth(payload);
        setAuth(nextAuth);
      },
      logout: () => {
        clearStoredAuth();
        setAuth(null);
      },
    }),
    [auth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
