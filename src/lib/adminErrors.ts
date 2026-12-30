export function describeAdminError(error: unknown, fallback: string): string {
  const code =
    typeof error === "object" && error && "code" in error ? String((error as { code: unknown }).code) : "";
  const message = error instanceof Error ? error.message : "";

  if (code === "permission-denied" || /permission|insufficient/i.test(message)) {
    return "Firestore blocked this save. Sign out, sign in again, and confirm this owner email is verified.";
  }
  if (code === "unauthenticated") {
    return "Sign in again before saving bakery changes.";
  }
  if (code === "unavailable" || /network|offline|failed to fetch/i.test(message)) {
    return "Could not reach Firestore. Check the connection and try again.";
  }
  if (message) return message;
  return fallback;
}
