import {
  signInWithEmailAndPassword,
  getIdTokenResult,
  signOut
} from "firebase/auth";

export function resolveBarberIdentity(username, accountMap) {
  const name = String(username || "").trim();
  if (!name || !Object.prototype.hasOwnProperty.call(accountMap, name)) {
    throw new Error("INVALID_CREDENTIALS");
  }
  return accountMap[name];
}

export async function authenticateBarber(auth, username, password, accountMap) {
  const email = resolveBarberIdentity(username, accountMap);
  const result = await signInWithEmailAndPassword(auth, email, password);
  try {
    const token = await getIdTokenResult(result.user, true);
    if (token.claims.barber !== true) {
      throw new Error("BARBER_PERMISSION_REQUIRED");
    }
    return result.user;
  } catch (error) {
    await signOut(auth);
    throw error;
  }
}