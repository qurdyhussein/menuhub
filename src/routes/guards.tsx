import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { JSX } from "react";

export function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-6">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function RequireRole({
  children,
  roles,
}: {
  children: JSX.Element;
  roles: Array<"superAdmin" | "owner" | "staff" | "customer">;
}) {
  const { claims, loading } = useAuth();
  if (loading) return <div className="p-6">Loading...</div>;
  if (!claims?.role || !roles.includes(claims.role)) return <Navigate to="/unauthorized" replace />;
  return children;
}