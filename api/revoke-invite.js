import { db, requireUser, sendError, method } from "./_firebase.js";
export default async function handler(req,res) {
 if(!method(req,res)) return;
 try {
  const user=await requireUser(req), id=String(req.body?.inviteId||"");
  const ref=db.ref(`invitations/${id}`), snap=await ref.get(), v=snap.val();
  if(!v || v.ownerUid!==user.uid) return res.status(403).json({error:"Not your invitation"});
  await ref.update({status:"revoked",sharing:false,revokedAt:Date.now()});
  await db.ref(`locations/${id}`).remove();
  res.json({ok:true});
 } catch(e) { sendError(res,e); }
}