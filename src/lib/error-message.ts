// ofetch errors put the backend JSON body on `data`.
// This helper keeps pages simple when showing API errors.
export function getErrorMessage(error: unknown, fallback = "Request failed.") {
  const err = error as { data?: { message?: string }; message?: string } | null;
  return err?.data?.message || err?.message || fallback;
}
