"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { LoginInput, RegisterInput } from "@/services/auth.service";
import {
  getMe,
  googleLogin,
  loginUser,
  logoutUser,
  registerUser,
} from "@/services/auth.service";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  loginWithGoogle: (credential: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await getMe();
      setUser(res.data.user);
    } catch {
      // Not logged in (or token expired) -> treat as logged out.
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // On first load, ask backend who the current user is (cookie-based auth).
    void refreshUser();
  }, [refreshUser]);

  const login = async (input: LoginInput) => {
    const res = await loginUser(input);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (input: RegisterInput) => {
    const res = await registerUser(input);
    setUser(res.data.user);
    return res.data.user;
  };

  const loginWithGoogle = async (credential: string) => {
    const res = await googleLogin(credential);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        refreshUser,
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
