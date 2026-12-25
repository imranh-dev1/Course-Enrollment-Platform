const isProduction = process.env.NODE_ENV === "production";

// Production always uses the first-party /api proxy so HttpOnly cookies stay
// same-origin. Local dev uses the backend directly unless BACKEND_URL is set.
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || "";

if (isProduction && configuredApiUrl && !configuredApiUrl.startsWith("/")) {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be '/api' in production to keep auth cookies first-party.",
  );
}

export const env = {
  apiBaseUrl:
    configuredApiUrl || (isProduction ? "/api" : "http://localhost:5000/api"),
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
};
