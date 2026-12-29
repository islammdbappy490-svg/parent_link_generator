import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";
const app=initializeApp(firebaseConfig), auth=getAuth(app);
const $=id=>document.getElementById(id);
let currentInvite=new URLSearchParams(location.search).get("invite"), lastUrl="", watch=null;
async function api(path,body={},method="POST"){
 const token=await auth.currentUser.getIdToken();
 const opt={method,headers:{Authorization:"Bearer "+token}};
 if(method!=="GET"){opt.headers["Content-Type"]="application/json";opt.body=JSON.stringify(body);}
 const url=method==="GET"?path+"?"+new URLSearchParams(body):path;
 const r=await fetch(url,opt), data=await r.json();if(!r.ok)throw new Error(data.error||"Request failed");return data;
}
function show(id){["authCard","ownerCard","participantCard"].forEach(x=>$(x).classList.add("hidden"));$(id).classList.remove("hidden");}
$("login").onclick=async()=>{try{await signInWithEmailAndPassword(auth,$("email").value,$("password").value)}catch(e){alert(e.message)}};
$("register").onclick=async()=>{try{await createUserWithEmailAndPassword(auth,$("email").value,$("password").value)}catch(e){alert(e.message)}};
$("logout").onclick=$("logout2").onclick=()=>signOut(auth);
onAuthStateChanged(auth,user=>{if(!user){show("authCard");return;} $("who").textContent="SIGNED IN: "+user.email;
 if(currentInvite){show("participantCard");$("inviteInfo").textContent="Invitation ID: "+currentInvite;}
 else show("ownerCard");});
$("create").onclick=async()=>{try{const d=await api("/api/create-invite",{hours:Number($("hours").value)});lastUrl=d.inviteUrl;$("inviteOut").textContent=lastUrl+"\nExpires: "+new Date(d.expiresAt).toLocaleString();$("copy").classList.remove("hidden");$("watchId").value=new URL(lastUrl).searchParams.get("invite");}catch(e){alert(e.message)}};
$("copy").onclick=async()=>{await navigator.clipboard.writeText(lastUrl);$("copy").textContent="COPIED";};
$("accept").onclick=async()=>{try{await api("/api/accept-invite",{inviteId:currentInvite});$("participantStatus").textContent="Invitation accepted. Sharing remains OFF until you start it.";alert("Invitation accepted. Sharing is still off.");}catch(e){alert(e.message)}};
$("shareOn").onclick=async()=>{try{if(!navigator.geolocation)throw Error("Geolocation unavailable. Use HTTPS browser.");await api("/api/set-sharing",{inviteId:currentInvite,enabled:true});watch=navigator.geolocation.watchPosition(async p=>{try{await api("/api/update-location",{inviteId:currentInvite,latitude:p.coords.latitude,longitude:p.coords.longitude,accuracy:p.coords.accuracy});$("participantStatus").textContent="SHARING ON · last update "+new Date().toLocaleTimeString();}catch(e){$("participantStatus").textContent=e.message;stopWatch();}},e=>{alert(e.message);stopWatch();},{enableHighAccuracy:true,maximumAge:10000,timeout:20000});$("participantStatus").textContent="Sharing enabled. Press STOP SHARING any time.";}catch(e){alert(e.message)}};
async function stopWatch(){if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null;}if(auth.currentUser&&currentInvite){try{await api("/api/set-sharing",{inviteId:currentInvite,enabled:false})}catch(e){}}$("participantStatus").textContent="Sharing is OFF.";}
$("shareOff").onclick=stopWatch;
$("refresh").onclick=async()=>{try{const d=await api("/api/get-location",{inviteId:$("watchId").value},"GET");$("locOut").textContent=d.sharing&&d.location?`Latitude: ${d.location.latitude}\nLongitude: ${d.location.longitude}\nAccuracy: ${d.location.accuracy??"unknown"} m\nUpdated: ${new Date(d.location.updatedAt).toLocaleString()}`:"No active shared location.";}catch(e){alert(e.message)}};
$("revoke").onclick=async()=>{try{await api("/api/revoke-invite",{inviteId:$("watchId").value});$("locOut").textContent="Invitation revoked; location deleted.";}catch(e){alert(e.message)}};
window.addEventListener("beforeunload",()=>{if(watch!==null)navigator.geolocation.clearWatch(watch);});
