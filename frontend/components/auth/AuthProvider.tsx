"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiGet, apiPatch, apiPost } from "@/lib/api";
import type { User } from "@/types/api";

const USER_QUERY_KEY = ["auth", "me"] as const;

interface Credentials {
  email: string;
  password: string;
}

interface AccountUpdate {
  current_password: string;
  email?: string;
  new_password?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  login: (credentials: Credentials) => Promise<User>;
  register: (credentials: Credentials) => Promise<User>;
  logout: () => Promise<void>;
  updateAccount: (update: AccountUpdate) => Promise<User>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const userQuery = useQuery<User | null, Error>({
    queryKey: USER_QUERY_KEY,
    queryFn: async () => {
      try {
        return await apiGet<User>("/auth/me");
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const loginMutation = useMutation({
    mutationFn: (credentials: Credentials) => apiPost<User>("/auth/login", credentials),
    onSuccess: (user) => queryClient.setQueryData(USER_QUERY_KEY, user),
  });
  const registerMutation = useMutation({
    mutationFn: (credentials: Credentials) => apiPost<User>("/auth/register", credentials),
    onSuccess: (user) => queryClient.setQueryData(USER_QUERY_KEY, user),
  });
  const logoutMutation = useMutation({
    mutationFn: () => apiPost<void>("/auth/logout"),
    onSuccess: () => queryClient.setQueryData(USER_QUERY_KEY, null),
  });
  const updateMutation = useMutation({
    mutationFn: (update: AccountUpdate) => apiPatch<User>("/auth/me", update),
    onSuccess: (user) => queryClient.setQueryData(USER_QUERY_KEY, user),
  });
  const { mutateAsync: loginUser } = loginMutation;
  const { mutateAsync: registerUser } = registerMutation;
  const { mutateAsync: logoutUser } = logoutMutation;
  const { mutateAsync: updateUser } = updateMutation;
  const { refetch: refetchUser } = userQuery;

  const login = useCallback(
    (credentials: Credentials) => loginUser(credentials),
    [loginUser]
  );
  const register = useCallback(
    (credentials: Credentials) => registerUser(credentials),
    [registerUser]
  );
  const logout = useCallback(
    async () => logoutUser(),
    [logoutUser]
  );
  const updateAccount = useCallback(
    (update: AccountUpdate) => updateUser(update),
    [updateUser]
  );
  const refreshUser = useCallback(async () => {
    await refetchUser();
  }, [refetchUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: userQuery.data ?? null,
      isLoading: userQuery.isLoading,
      error: userQuery.error,
      login,
      register,
      logout,
      updateAccount,
      refreshUser,
    }),
    [
      userQuery.data,
      userQuery.isLoading,
      userQuery.error,
      login,
      register,
      logout,
      updateAccount,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
