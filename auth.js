/* Google sign-in for the website version. Not used inside Claude, where Claude handles access.
   The config below identifies the Firebase project. It is not a secret.
   This screen only hides the page: the site's files are public. Anything confidential
   must be protected by Firestore rules, never by this file. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const auth = getAuth(initializeApp({
  apiKey: "AIzaSyCYRK4wqehW0TNQij2Z-THgtUaf8bDHyNE",
  authDomain: "suivi-financier-695df.firebaseapp.com",
  projectId: "suivi-financier-695df",
  appId: "1:724463087611:web:cc7eda70cec34304bee55e"
}));
const $ = i => document.getElementById(i);
const say = t => $("gateMsg").textContent = t;
const ERR = {
  "auth/operation-not-allowed": "Google sign-in is not turned on yet for this site.",
  "auth/configuration-not-found": "Google sign-in is not turned on yet for this site.",
  "auth/unauthorized-domain": "This web address is not authorised for sign-in yet.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/cancelled-popup-request": "",
  "auth/network-request-failed": "No connection. Check your network and try again."
};
// The previous app used anonymous sessions: only a Google account opens this one.
const google = u => !!u && u.providerData.some(p => p.providerId === "google.com");

onAuthStateChanged(auth, u => {
  const ok = google(u);
  document.documentElement.classList.toggle("locked", !ok);
  $("signOut").hidden = !ok;
  $("signIn").disabled = false;
  say("");
});
$("signIn").onclick = async () => {
  say("");
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  try { await signInWithPopup(auth, p); }
  catch (e) { say(ERR[e.code] ?? "Sign-in did not work. Please try again."); }
};
$("signOut").onclick = () => signOut(auth);
