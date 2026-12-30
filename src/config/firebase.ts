/**
 * Firebase web config for the bakery admin and live menu.
 *
 * Prefer Vite env vars. The fallback constants are the public Firebase web
 * client values for chef-t-cakes. If a required value is missing, the public
 * site keeps using the static menu and gallery.
 *
 * Env vars:
 * - VITE_FIREBASE_API_KEY
 * - VITE_FIREBASE_AUTH_DOMAIN
 * - VITE_FIREBASE_PROJECT_ID
 * - VITE_FIREBASE_APP_ID
 * - VITE_FIREBASE_STORAGE_BUCKET
 * - VITE_FIREBASE_MESSAGING_SENDER_ID
 * - VITE_FIREBASE_USE_EMULATOR (optional, "true" for local emulators)
 */

export const ADMIN_EMAILS = [
  "fontherese6@gmail.com",
  "cynthiaflorencemuluh@gmail.com",
] as const;

export const FALLBACK_FIREBASE_API_KEY = "AIzaSyDCw6MKIepxIStJtgjDoGHYITD4R9Pd1pA";
export const FALLBACK_FIREBASE_AUTH_DOMAIN = "chef-t-cakes.firebaseapp.com";
export const FALLBACK_FIREBASE_PROJECT_ID = "chef-t-cakes";
export const FALLBACK_FIREBASE_STORAGE_BUCKET = "chef-t-cakes.firebasestorage.app";
export const FALLBACK_FIREBASE_MESSAGING_SENDER_ID = "864997659645";
export const FALLBACK_FIREBASE_APP_ID = "1:864997659645:web:5b25b064c5acdb7a0fbf94";

export type FirebaseWebConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

function readEnv(name: keyof ImportMetaEnv): string {
  const env = import.meta.env;
  const value = env?.[name];
  return typeof value === "string" ? value.trim() : "";
}

function isPlaceholder(value: string): boolean {
  return !value || value.startsWith("PLACEHOLDER");
}

export function getFirebaseConfig(): FirebaseWebConfig {
  return {
    apiKey: readEnv("VITE_FIREBASE_API_KEY") || FALLBACK_FIREBASE_API_KEY,
    authDomain: readEnv("VITE_FIREBASE_AUTH_DOMAIN") || FALLBACK_FIREBASE_AUTH_DOMAIN,
    projectId: readEnv("VITE_FIREBASE_PROJECT_ID") || FALLBACK_FIREBASE_PROJECT_ID,
    storageBucket: readEnv("VITE_FIREBASE_STORAGE_BUCKET") || FALLBACK_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: readEnv("VITE_FIREBASE_MESSAGING_SENDER_ID") || FALLBACK_FIREBASE_MESSAGING_SENDER_ID,
    appId: readEnv("VITE_FIREBASE_APP_ID") || FALLBACK_FIREBASE_APP_ID,
  };
}

export function isFirebaseConfigured(config = getFirebaseConfig()): boolean {
  if (import.meta.env?.VITE_FIREBASE_USE_EMULATOR === "true") return true;
  return (
    !isPlaceholder(config.apiKey) &&
    !isPlaceholder(config.authDomain) &&
    !isPlaceholder(config.projectId) &&
    !isPlaceholder(config.appId)
  );
}

export function isAllowlistedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}

export function canManageBakery(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined,
): boolean {
  return Boolean(emailVerified) && isAllowlistedEmail(email);
}

export function shouldUseFirebaseEmulator(): boolean {
  return import.meta.env?.VITE_FIREBASE_USE_EMULATOR === "true";
}
