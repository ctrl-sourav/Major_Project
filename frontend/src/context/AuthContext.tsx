import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { Role } from "../types";

interface AuthContextType {
  role: Role | null;
  userId: string | null;
  token: string | null;
  darkMode: boolean;
  setRole: (role: Role | null) => void;
  setUserId: (userId: string | null) => void;
  setToken: (token: string | null) => void;
  toggleDarkMode: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isValidRole(value: string | null): value is Role {
  return (
    value === "FARMER" ||
    value === "DISTRIBUTOR" ||
    value === "RETAILER" ||
    value === "ADMIN"
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role | null>(() => {
    const stored = localStorage.getItem("role");
    return isValidRole(stored) ? stored : null;
  });

  const [userId, setUserIdState] = useState<string | null>(() => {
    return localStorage.getItem("userId");
  });

  const [token, setTokenState] = useState<string | null>(() => {
    return localStorage.getItem("token");
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  const setRole = (r: Role | null) => {
    setRoleState(r);
    if (r) localStorage.setItem("role", r);
    else localStorage.removeItem("role");
  };

  const setUserId = (id: string | null) => {
    setUserIdState(id);
    if (id) localStorage.setItem("userId", id);
    else localStorage.removeItem("userId");
  };

  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) localStorage.setItem("token", t);
    else localStorage.removeItem("token");
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const logout = () => {
    setRole(null);
    setUserId(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ role, userId, token, darkMode, setRole, setUserId, setToken, toggleDarkMode, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
