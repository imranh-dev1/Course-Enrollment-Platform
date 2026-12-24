import { ofetch } from "ofetch";
import { env } from "./env";

// Shared API client.
// credentials: "include" is required so browser sends/receives HttpOnly auth cookie.
export const api = ofetch.create({
  baseURL: env.apiBaseUrl,
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
});
