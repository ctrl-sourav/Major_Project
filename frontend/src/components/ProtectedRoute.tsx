import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../context/useAuth";
import type { Role } from "../types";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole: Role;
}

export default function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const { role, token } = useAuth();

  if (!role || !token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
