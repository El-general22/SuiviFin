/* Payment server: shows the price, opens Stripe Checkout, and grants lifetime access when Stripe confirms. */
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const Stripe = require("stripe");

initializeApp();
const db = getFirestore();
const STRIPE_KEY = defineSecret("STRIPE_KEY");
const STRIPE_WEBHOOK_SECRET = defineSecret("STRIPE_WEBHOOK_SECRET");
const PRICE_ID = defineString("PRICE_ID");
const SITE = "https://app.consult-gherio.fr";
const PRODUCT = "culture-assessment";
const base = { region: "europe-west1", maxInstances: 5 };
const stripe = () => new Stripe(STRIPE_KEY.value());

function user(req) {
  if (req.auth?.token.firebase?.sign_in_provider !== "google.com") throw new HttpsError("unauthenticated", "Sign in with Google.");
  return req.auth;
}

let shown = null;
exports.offer = onCall({ ...base, cors: [SITE], secrets: [STRIPE_KEY] }, async req => {
  user(req);
  if (!shown || Date.now() - shown.at > 600000) {
    const p = await stripe().prices.retrieve(PRICE_ID.value());
    const digits = new Intl.NumberFormat("en", { style: "currency", currency: p.currency }).resolvedOptions().maximumFractionDigits;
    shown = { at: Date.now(), amount: p.unit_amount / 10 ** digits, currency: p.currency.toUpperCase() };
  }
  return { amount: shown.amount, currency: shown.currency };
});

exports.checkout = onCall({ ...base, cors: [SITE], secrets: [STRIPE_KEY] }, async req => {
  const { uid, token } = user(req);
  if ((await db.doc(`entitlements/${uid}`).get()).data()?.assessment === true) return { already: true };
  const s = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: PRICE_ID.value(), quantity: 1 }],
    customer_email: token.email,
    client_reference_id: uid,
    metadata: { product: PRODUCT, uid },
    success_url: `${SITE}/?payment=done#assessment`,
    cancel_url: `${SITE}/?payment=cancelled#assessment`
  });
  return { url: s.url };
});

exports.stripeWebhook = onRequest({ ...base, secrets: [STRIPE_KEY, STRIPE_WEBHOOK_SECRET] }, async (req, res) => {
  let event;
  try {
    event = stripe().webhooks.constructEvent(req.rawBody, req.headers["stripe-signature"], STRIPE_WEBHOOK_SECRET.value());
  } catch {
    return res.status(400).send("Bad signature");
  }
  const o = event.data.object;
  if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) {
    // The Stripe account may sell other things: act only on this product, and only once the money is in.
    if (o.metadata?.product === PRODUCT && o.metadata.uid && o.payment_status !== "unpaid") {
      const ref = db.doc(`entitlements/${o.metadata.uid}`);
      await db.runTransaction(async t => {
        const old = (await t.get(ref)).data();
        if (old?.session === o.id) return; // Stripe can resend an event: never undo a later refund
        t.set(ref, { assessment: true, session: o.id, payment: o.payment_intent ?? null, paidAt: FieldValue.serverTimestamp() });
      });
    }
  } else if (event.type === "charge.refunded" && o.refunded && o.payment_intent) {
    const hit = await db.collection("entitlements").where("payment", "==", o.payment_intent).get();
    await Promise.all(hit.docs.map(d => d.ref.update({ assessment: false, refundedAt: FieldValue.serverTimestamp() })));
  }
  res.json({ received: true });
});
