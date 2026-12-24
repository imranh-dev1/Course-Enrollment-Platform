"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { GoogleSignInButton } from "@/components/forms/google-signin-button";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";
import { useAuth } from "@/providers/auth-provider";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function getDashboardPath(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "INSTRUCTOR") return "/instructor";
  return "/student";
}

export function LoginForm() {
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const loggedInUser = await login(values);
      const destination = nextPath || getDashboardPath(loggedInUser.role);
      router.push(destination);
      router.refresh();
    } catch (err) {
      setServerError(getErrorMessage(err, "Login failed."));
    }
  };

  const handleGoogle = async (credential: string) => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const loggedInUser = await loginWithGoogle(credential);
      const destination = nextPath || getDashboardPath(loggedInUser.role);
      router.push(destination);
      router.refresh();
    } catch (err) {
      setServerError(getErrorMessage(err, "Google login failed."));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
      <p className="mt-2 text-sm text-slate-600">
        Log in to continue learning.
      </p>

      {serverError ? (
        <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            {...register("email")}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
            placeholder="you@example.com"
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            {...register("password")}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
            placeholder="Enter your password"
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || googleLoading}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-500">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton onCredential={handleGoogle} />
      {googleLoading ? (
        <p className="mt-2 text-xs text-slate-500">Signing in with Google...</p>
      ) : null}

      <p className="mt-5 text-sm text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href={
            nextPath
              ? `/register?next=${encodeURIComponent(nextPath)}`
              : "/register"
          }
          className="font-medium text-teal-700 hover:underline"
        >
          Register
        </Link>
      </p>
    </div>
  );
}
