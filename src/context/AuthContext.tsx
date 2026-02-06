import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, getIdTokenResult } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "../lib/firebase";

type Claims = {
  role?: "superAdmin" | "owner" | "staff" | "customer";
  tenantId?: string;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  claims: Claims | null;
};

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  claims: null,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [claims, setClaims] = useState<Claims | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const token = await getIdTokenResult(u);
        const { role, tenantId } = token.claims as Claims;
        setClaims({ role, tenantId });
      } else {
        setClaims(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, claims }}>
      {children}
    </AuthContext.Provider>
  );
}