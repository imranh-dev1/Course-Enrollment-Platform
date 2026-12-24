import { api } from "@/lib/api";
import type { ApiResponse, User } from "@/types";

type AuthPayload = { user: User };

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export async function registerUser(input: RegisterInput) {
  return api<ApiResponse<AuthPayload>>("/auth/register", {
    method: "POST",
    body: input,
  });
}

export async function loginUser(input: LoginInput) {
  return api<ApiResponse<AuthPayload>>("/auth/login", {
    method: "POST",
    body: input,
  });
}

export async function googleLogin(credential: string) {
  return api<ApiResponse<AuthPayload>>("/auth/google", {
    method: "POST",
    body: { credential },
  });
}

export async function logoutUser() {
  return api<ApiResponse<Record<string, never>>>("/auth/logout", {
    method: "POST",
  });
}

export async function getMe() {
  return api<ApiResponse<AuthPayload>>("/auth/me", {
    method: "GET",
  });
}
