/* Website version only. The questions are public (questions.js). Sign-in unlocks the results,
   the Navigator and saving. The config identifies the Firebase project and is not a secret.
   Protection comes from firestore.rules (who can read what) and functions/ (payment, switched off). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-functions.js";

const fb = initializeApp({
  apiKey: "AIzaSyCYRK4wqehW0TNQij2Z-THgtUaf8bDHyNE",
  authDomain: "suivi-financier-695df.firebaseapp.com",
  projectId: "suivi-financier-695df",
  appId: "1:724463087611:web:cc7eda70cec34304bee55e"
});
const auth = getAuth(fb), db = getFirestore(fb), fn = getFunctions(fb, "europe-west1");
const $ = i => document.getElementById(i), say = t => $("gateMsg").textContent = t, pay = t => $("payMsg").textContent = t;
const ERR = {
  "auth/operation-not-allowed": "Google sign-in is not turned on yet for this site.",
  "auth/configuration-not-found": "Google sign-in is not turned on yet for this site.",
  "auth/unauthorized-domain": "This web address is not authorised for sign-in yet.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/cancelled-popup-request": "",
  "auth/network-request-failed": "No connection. Check your network and try again."
};
const google = u => !!u && u.providerData.some(p => p.providerId === "google.com");
const content = async n => JSON.parse((await getDoc(doc(db, "content", n))).data().json);
const back = new URLSearchParams(location.search).get("payment"); // payment is switched off; kept for later
const PAYMENT_ON = false; // true again when the assessment is charged
const guest = () => { try { return JSON.parse(localStorage.getItem("cn-ans2") || "{}"); } catch { return {}; } };
let app = null, uid = null, open = null;

function locked(on) {
  document.documentElement.classList.toggle("locked", on);
  $("headSignIn").hidden = !on;
  $("signOut").hidden = on;
}

onAuthStateChanged(auth, async u => {
  if (uid && u?.uid !== uid) return location.reload(); // signed out or switched: start again
  document.querySelectorAll(".signin").forEach(b => b.disabled = false);
  if (!google(u)) { locked(true); return; }
  if (app) return;
  uid = u.uid; say("Opening…");
  try {
    const navigator = await content("navigator"), mine = doc(db, "profiles", uid);
    app = startApp({ navigator }, { save: d => setDoc(mine, d) });
    locked(false); say("");
    if (PAYMENT_ON) return watch(mine);
    const [a, p] = await Promise.all([content("assessment"), getDoc(mine)]);
    app.unlock(a, p.data()?.answers, guest());
    if (!location.hash) location.hash = "assessment";
  } catch { uid = null; say("The app could not open. Please try again in a few minutes."); }
});

/* Payment (switched off): the entitlement is written by the Stripe webhook. */
function watch(mine) {
  onSnapshot(doc(db, "entitlements", uid), async s => {
    const paid = s.data()?.assessment === true;
    if (paid === open) return;
    open = paid;
    if (!paid) { app.lock(); return offer(); }
    try {
      const [a, p] = await Promise.all([content("assessment"), getDoc(mine)]);
      app.unlock(a, p.data()?.answers, guest());
      if (back) history.replaceState(null, "", location.pathname + location.hash);
    } catch { open = null; $("pay").hidden = false; pay("Your payment is recorded, but the questions could not load. Reload the page."); }
  }, () => { app.lock(); pay("We could not check your access. Reload the page."); });
}
async function offer() {
  const b = $("buy");
  if (back === "done") pay("Confirming your payment. This usually takes a few seconds.");
  else if (back === "cancelled") pay("Payment cancelled. You have not been charged.");
  try {
    const { data } = await httpsCallable(fn, "offer")();
    b.textContent = `Unlock for ${new Intl.NumberFormat(undefined, { style: "currency", currency: data.currency }).format(data.amount)}`;
    b.disabled = back === "done";
    if (b.disabled) setTimeout(() => { if (!open) { b.disabled = false; pay("Your payment is not confirmed yet. If you have paid, wait a little and reload before trying again."); } }, 60000);
  } catch { pay("Payment is not available right now. Please try again later."); }
}
$("buy").onclick = async () => {
  $("buy").disabled = true; pay("Opening the payment page…");
  try {
    const { data } = await httpsCallable(fn, "checkout")();
    if (data.url) location.assign(data.url); else pay("You already have access. Reload the page.");
  } catch { $("buy").disabled = false; pay("The payment page could not open. Please try again."); }
};

async function signIn() {
  say("");
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  try { await signInWithPopup(auth, p); }
  catch (e) { say(ERR[e.code] ?? "Sign-in did not work. Please try again."); }
}
document.querySelectorAll(".signin").forEach(b => b.onclick = signIn);
$("signOut").onclick = () => signOut(auth);
