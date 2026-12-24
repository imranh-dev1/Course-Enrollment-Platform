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

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const { register: registerUser, loginWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const user = await registerUser(values);
      const destination =
        nextPath ||
        (user.role === "ADMIN"
          ? "/admin"
          : user.role === "INSTRUCTOR"
            ? "/instructor"
            : "/student");
      router.push(destination);
      router.refresh();
    } catch (err) {
      setServerError(getErrorMessage(err, "Registration failed."));
    }
  };

  const handleGoogle = async (credential: string) => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle(credential);
      const destination =
        nextPath ||
        (user.role === "ADMIN"
          ? "/admin"
          : user.role === "INSTRUCTOR"
            ? "/instructor"
            : "/student");
      router.push(destination);
      router.refresh();
    } catch (err) {
      setServerError(getErrorMessage(err, "Google sign-in failed."));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
      <p className="mt-2 text-sm text-slate-600">
        Join SkillUp and start learning.
      </p>

      {serverError ? (
        <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            {...register("name")}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
            placeholder="Your name"
          />
          {errors.name ? (
            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="register-email"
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
            htmlFor="register-password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="register-password"
            type="password"
            {...register("password")}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
            placeholder="At least 6 characters"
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
          {isSubmitting ? "Creating account..." : "Create account"}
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
        Already have an account?{" "}
        <Link
          href={
            nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"
          }
          className="font-medium text-teal-700 hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
