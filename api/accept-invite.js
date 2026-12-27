import { db, requireUser, sendError, method } from "./_firebase.js";
export default async function handler(req,res) {
  if (!method(req,res)) return;
  try {
    const user = await requireUser(req);
    const id = String(req.body?.inviteId || "");
    if (!/^[A-Za-z0-9_-]{20,80}$/.test(id)) return res.status(400).json({error:"Invalid invitation"});
    const ref = db.ref(`invitations/${id}`);
    let failure = null;
    await ref.transaction(v => {
      if (!v || v.status !== "pending" || v.expiresAt < Date.now() || v.ownerUid === user.uid) { failure="Invitation is invalid, expired, or already used"; return; }
      v.status="active"; v.participantUid=user.uid; v.acceptedAt=Date.now(); v.sharing=false; return v;
    });
    const snap=await ref.get(), v=snap.val();
    if (failure || !v || v.participantUid !== user.uid || v.status !== "active") return res.status(400).json({error:failure || "Could not accept invitation"});
    res.json({ok:true});
  } catch(e) { sendError(res,e); }
}