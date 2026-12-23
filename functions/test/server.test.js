// Needs the Firestore emulator: see "Tests" in README.md
process.env.GCLOUD_PROJECT = "suivi-financier-695df";
process.env.STRIPE_KEY = "sk_test_x"; process.env.STRIPE_WEBHOOK_SECRET = "whsec_test"; process.env.PRICE_ID = "price_x";
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error("Run inside the emulator, never against the real project.");
const test = require("node:test"), assert = require("node:assert"), Real = require("stripe");
let made = null;
require.cache[require.resolve("stripe")].exports = function () {
  return { webhooks: new Real("sk_test_x").webhooks, prices: { retrieve: async () => ({ unit_amount: 4900, currency: "eur" }) },
    checkout: { sessions: { create: async o => (made = o, { url: "https://checkout.stripe.com/x" }) } } };
};
const F = require("../index.js"), { getFirestore } = require("firebase-admin/firestore"), db = getFirestore();
const auth = (uid, p = "google.com") => ({ auth: { uid, token: { email: "a@b.c", firebase: { sign_in_provider: p } } } });
const paid = async u => (await db.doc("entitlements/" + u).get()).data()?.assessment;
async function hook(type, object, secret = "whsec_test") {
  const body = JSON.stringify({ id: "evt", object: "event", type, data: { object } });
  const sig = new Real("sk_test_x").webhooks.generateTestHeaderString({ payload: body, secret });
  let code = 200;
  await new Promise(ok => { const res = { status(c) { code = c; return res }, send: ok, json: ok, on() {}, setHeader() {}, getHeader() {} };
    F.stripeWebhook({ method: "POST", headers: { "stripe-signature": sig }, header() {}, rawBody: Buffer.from(body) }, res); });
  return code;
}
const ses = (uid, x = {}) => ({ id: "cs_" + uid, object: "checkout.session", payment_status: "paid", payment_intent: "pi_" + uid, metadata: { product: "culture-assessment", uid }, ...x });

test("callables refuse visitors and anonymous sessions", async () => {
  for (const f of [F.offer, F.checkout]) for (const r of [{}, auth("a", "anonymous")]) await assert.rejects(async () => f.run(r), /Google/);
});
test("offer shows the Stripe price; checkout ties the payment to the account", async () => {
  assert.deepEqual(await F.offer.run(auth("a")), { amount: 49, currency: "EUR" });
  assert.equal((await F.checkout.run(auth("a"))).url, "https://checkout.stripe.com/x");
  assert.equal(made.metadata.uid, "a"); assert.equal(made.line_items[0].price, "price_x");
});
test("forged webhook grants nothing", async () => { assert.equal(await hook("checkout.session.completed", ses("f"), "whsec_wrong"), 400); assert.equal(await paid("f"), undefined); });
test("unpaid session and other products grant nothing", async () => {
  await hook("checkout.session.completed", ses("g", { payment_status: "unpaid" })); await hook("checkout.session.completed", ses("h", { metadata: { uid: "h" } }));
  assert.equal(await paid("g"), undefined); assert.equal(await paid("h"), undefined);
});
test("payment grants, repeat purchase is stopped, refund revokes, resent event does not restore", async () => {
  await hook("checkout.session.completed", ses("p")); assert.equal(await paid("p"), true);
  assert.deepEqual(await F.checkout.run(auth("p")), { already: true });
  await hook("charge.refunded", { object: "charge", refunded: false, payment_intent: "pi_p" }); assert.equal(await paid("p"), true);
  await hook("charge.refunded", { object: "charge", refunded: true, payment_intent: "pi_p" }); assert.equal(await paid("p"), false);
  await hook("checkout.session.completed", ses("p")); assert.equal(await paid("p"), false);
});
