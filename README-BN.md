# PARENT LINK GENERATOR — সেটআপ

## এই প্যাকেজে কী আছে
- Mobile-friendly dark/neon-green web app
- Firebase Email/Password login ও registration
- Owner-created single-use invitation; মেয়াদ ১–৭২ ঘণ্টা
- Invitee-কে নিজে লগইন করে invitation accept করতে হয়
- Location sharing আলাদা করে START করতে হয়
- STOP SHARING, owner-side revoke, expiry
- Location data শুধুমাত্র server-side API দিয়ে লেখা/পড়া হয়

## ১) Firebase প্রস্তুত করো
1. Firebase Console → Authentication → Sign-in method → Email/Password Enable.
2. Project settings → General → Your apps → Web app তৈরি করো.
3. Web config থেকে `apiKey` এবং `appId` নিয়ে `public/firebase-config.js`-এ বসাও.
4. Realtime Database-এর Rules-এ `database.rules.json`-এর নিয়ম রাখো (সব client read/write বন্ধ).

## ২) Vercel Environment Variables
Vercel Project → Settings → Environment Variables-এ যোগ করো:
- `FIREBASE_DATABASE_URL` = `https://parent-control-x-default-rtdb.firebaseio.com`
- `FIREBASE_SERVICE_ACCOUNT_JSON` = Firebase Console → Project settings → Service accounts থেকে তৈরি service-account JSON-এর সম্পূর্ণ এক লাইনের JSON
- `APP_BASE_URL` = তোমার Vercel deployment URL, যেমন `https://your-project.vercel.app`

Service-account JSON কখনো HTML/JavaScript, GitHub repository বা chat-এ দেবে না। শুধু Vercel-এর server-side Environment Variables-এ রাখবে.

## ৩) Deploy
1. ZIP extract করে GitHub repository-তে সব ফাইল upload করো.
2. Vercel-এ repository import করে Deploy করো.
3. Environment Variables যোগ করার পর Redeploy করো.
4. HTTPS URL-এ অ্যাপ খোলো.

## ৪) ব্যবহার
- Owner account register/login → validity বেছে Generate Invitation.
- Invitee link খুলে নিজের account register/login → Accept Invitation.
- তারপর আলাদা করে Start Location Sharing চাপবে এবং browser permission দেবে.
- Stop Sharing চাপলে API-তে sharing false হবে এবং stored latest location মুছে যাবে.
- Owner invitation ID দিয়ে Refresh Location; Revoke Invitation দিয়ে বাতিল করতে পারবে.

## গুরুত্বপূর্ণ সীমাবদ্ধতা ও নিরাপত্তা
- এটি starter implementation; production-এ ব্যবহারের আগে Firebase project, Vercel environment variables, HTTPS, authentication ও access control পরীক্ষা করতে হবে.
- Browser tab/app বন্ধ হলে watch বন্ধ হতে পারে; নির্ভরযোগ্য background tracking এই web app দেয় না.
- Owner-এর account identity এখন যেকোনো registered user হতে পারে; public launch-এর আগে owner allowlist/role verification যোগ করো.
- API-তে rate limiting, audit log, data retention cleanup, CSRF/origin policy, email verification এবং abuse controls যোগ না করে public production-এ ব্যবহার কোরো না.
- Firebase Admin SDK service account অত্যন্ত সংবেদনশীল. Leak হলে rotate/revoke করো.
- Location is sensitive personal data. কেবল স্পষ্ট সম্মতি, প্রয়োজনীয় সীমিত সময়, এবং সহজে বন্ধ করার সুযোগে ব্যবহার করো.
