import crypto from "node:crypto";
import { db, requireUser, sendError, method } from "./_firebase.js";

export default async function handler(req, res) {
  if (!method(req,res)) return;
  try {
    const user = await requireUser(req);
    const hours = Math.min(Math.max(Number(req.body?.hours || 24), 1), 72);
    const id = crypto.randomBytes(24).toString("base64url");
    const now = Date.now();
    await db.ref(`invitations/${id}`).set({
      ownerUid: user.uid, createdAt: now, expiresAt: now + hours*3600000,
      status: "pending", participantUid: null
    });
    res.status(200).json({ inviteUrl: `${process.env.APP_BASE_URL}/?invite=${id}`, expiresAt: now + hours*3600000 });
  } catch(e) { sendError(res,e); }
}