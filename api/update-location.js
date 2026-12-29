import { db, requireUser, sendError, method } from "./_firebase.js";
export default async function handler(req,res) {
  if (!method(req,res)) return;
  try {
    const user=await requireUser(req), id=String(req.body?.inviteId||"");
    const lat=Number(req.body?.latitude), lng=Number(req.body?.longitude), accuracy=Number(req.body?.accuracy);
    if (!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lng)||lng < -180||lng>180) return res.status(400).json({error:"Invalid coordinates"});
    const ref=db.ref(`invitations/${id}`), snap=await ref.get(), v=snap.val();
    if (!v || v.status!=="active" || v.participantUid!==user.uid || v.expiresAt<Date.now() || v.sharing!==true) return res.status(403).json({error:"Sharing is not active"});
    await db.ref(`locations/${id}`).set({latitude:lat,longitude:lng,accuracy:Number.isFinite(accuracy)?Math.max(0,accuracy):null,updatedAt:Date.now()});
    res.json({ok:true});
  } catch(e) { sendError(res,e); }
}