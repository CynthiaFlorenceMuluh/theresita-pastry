import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const adminSource = readFileSync("src/pages/AdminPage.tsx", "utf8").replace(/\/\/.*$/gm, "");

test("admin auth uses email and password only", () => {
  assert.match(adminSource, /signInWithEmailAndPassword/);
  assert.match(adminSource, /createUserWithEmailAndPassword/);
  assert.doesNotMatch(adminSource, /signInWithPopup|signInWithRedirect|GoogleAuthProvider|OAuthProvider/);
});

test("verification and reset emails omit actionCodeSettings and continue URLs", () => {
  assert.match(adminSource, /sendEmailVerification\(credential\.user\)/);
  assert.match(adminSource, /sendEmailVerification\(current\)/);
  assert.match(adminSource, /sendPasswordResetEmail\(services\.auth, email\.trim\(\)\)/);
  assert.doesNotMatch(adminSource, /actionCodeSettings|continueUrl|handleCodeInApp/);
});

test("admin load and verification force-refresh the ID token", () => {
  assert.match(adminSource, /await next\.getIdToken\(true\)/);
  assert.match(adminSource, /await current\.getIdToken\(true\)/);
  const apiSource = readFileSync("src/lib/adminApi.ts", "utf8");
  assert.match(apiSource, /getIdTokenResult\(true\)/);
});
