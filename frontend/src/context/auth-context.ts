import { createContext } from "react";
import type { Role } from "../types";

export interface AuthContextType {
  role: Role | null;
  userId: string | null;
  token: string | null;
  privateKey: string | null;
  darkMode: boolean;
  setRole: (role: Role | null) => void;
  setUserId: (userId: string | null) => void;
  setToken: (token: string | null) => void;
  setPrivateKey: (privateKey: string | null, userId?: string | null) => void;
  toggleDarkMode: () => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
