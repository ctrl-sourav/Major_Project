import { useState, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import type { Role } from "../types";
import { AuthContext } from "./auth-context";

function isValidRole(value: string | null): value is Role {
  return (
    value === "FARMER" ||
    value === "DISTRIBUTOR" ||
    value === "RETAILER" ||
    value === "ADMIN"
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const userIdRef = useRef<string | null>(null);
  const [privateKeysByUserId, setPrivateKeysByUserId] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem("privateKeysByUserId");
    if (!stored) {
      return {};
    }

    try {
      return JSON.parse(stored) as Record<string, string>;
    } catch {
      return {};
    }
  });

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

  const [privateKey, setPrivateKeyState] = useState<string | null>(() => {
    const storedUserId = localStorage.getItem("userId");
    const storedKeys = localStorage.getItem("privateKeysByUserId");

    if (!storedUserId || !storedKeys) {
      return null;
    }

    try {
      const parsed = JSON.parse(storedKeys) as Record<string, string>;
      return parsed[storedUserId] || null;
    } catch {
      return null;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    userIdRef.current = userId;
    setPrivateKeyState(userId ? privateKeysByUserId[userId] || null : null);
  }, [userId, privateKeysByUserId]);

  useEffect(() => {
    localStorage.setItem("privateKeysByUserId", JSON.stringify(privateKeysByUserId));
  }, [privateKeysByUserId]);

  const setRole = (r: Role | null) => {
    setRoleState(r);
    if (r) localStorage.setItem("role", r);
    else localStorage.removeItem("role");
  };

  const setUserId = (id: string | null) => {
    setUserIdState(id);
    userIdRef.current = id;
    if (id) localStorage.setItem("userId", id);
    else localStorage.removeItem("userId");
  };

  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) localStorage.setItem("token", t);
    else localStorage.removeItem("token");
  };

  const setPrivateKey = (key: string | null, userIdOverride?: string | null) => {
    setPrivateKeyState(key);

    const targetUserId = userIdOverride ?? userIdRef.current;
    if (!targetUserId) {
      return;
    }

    setPrivateKeysByUserId((prev) => {
      if (!key) {
        const next = { ...prev };
        delete next[targetUserId];
        return next;
      }

      return {
        ...prev,
        [targetUserId]: key,
      };
    });
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const logout = () => {
    setRole(null);
    setUserId(null);
    setToken(null);
    setPrivateKeyState(null);
    userIdRef.current = null;
  };

  return (
    <AuthContext.Provider
      value={{
        role,
        userId,
        token,
        privateKey,
        darkMode,
        setRole,
        setUserId,
        setToken,
        setPrivateKey,
        toggleDarkMode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
