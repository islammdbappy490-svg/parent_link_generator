import { db, requireUser, sendError, method } from "./_firebase.js";
export default async function handler(req,res) {
 if(!method(req,res)) return;
 try {
  const user=await requireUser(req), id=String(req.body?.inviteId||""), enabled=req.body?.enabled===true;
  const ref=db.ref(`invitations/${id}`), snap=await ref.get(), v=snap.val();
  if(!v || v.status!=="active" || v.participantUid!==user.uid || v.expiresAt<Date.now()) return res.status(403).json({error:"Invitation unavailable"});
  await ref.update({sharing:enabled, sharingChangedAt:Date.now()});
  if(!enabled) await db.ref(`locations/${id}`).remove();
  res.json({ok:true});
 } catch(e) { sendError(res,e); }
}