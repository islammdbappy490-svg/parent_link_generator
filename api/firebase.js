import admin from "firebase-admin";

if (!admin.apps.length) {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON");
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(raw)),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  });
}
export const db = admin.database();
export const auth = admin.auth();

export async function requireUser(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    const e = new Error("Sign-in required"); e.status = 401; throw e;
  }
  return auth.verifyIdToken(header.slice(7));
}
export function sendError(res, error) {
  res.status(error.status || 500).json({ error: error.message || "Server error" });
}
export function method(req, res, expected="POST") {
  if (req.method !== expected) { res.status(405).json({error:"Method not allowed"}); return false; }
  return true;
}
