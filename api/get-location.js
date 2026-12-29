import { db, requireUser, sendError, method } from "./_firebase.js";
export default async function handler(req,res) {
 if(!method(req,res,"GET")) return;
 try {
  const user=await requireUser(req), id=String(req.query.inviteId||"");
  const snap=await db.ref(`invitations/${id}`).get(), v=snap.val();
  if(!v || v.ownerUid!==user.uid) return res.status(403).json({error:"Not your invitation"});
  if(v.expiresAt<Date.now() || v.status!=="active" || v.sharing!==true) return res.json({sharing:false,location:null});
  const loc=(await db.ref(`locations/${id}`).get()).val();
  res.json({sharing:true,location:loc||null,expiresAt:v.expiresAt});
 } catch(e) { sendError(res,e); }
}