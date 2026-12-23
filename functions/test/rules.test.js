const test = require("node:test"), assert = require("node:assert"), H = process.env.FIRESTORE_EMULATOR_HOST;
const P = "suivi-financier-695df", U = `http://${H}/v1/projects/${P}/databases/(default)/documents/`;
const b = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const tok = (uid, p = "google.com") => uid && `${b({ alg: "none" })}.${b({ sub: uid, user_id: uid, aud: P, iss: "https://securetoken.google.com/" + P, iat: 1, exp: 9999999999, firebase: { sign_in_provider: p, identities: {} } })}.`;
const call = async (path, t, body) => (await fetch(U + path, { method: body ? "PATCH" : "GET", headers: { "content-type": "application/json", ...(t && { authorization: "Bearer " + t }) }, body: body && JSON.stringify(body) })).status;
const prof = (n = 1, x = {}) => ({ fields: { answers: { mapValue: { fields: Object.fromEntries(Array.from({ length: n }, (_, i) => ["k" + i, { integerValue: 1 }])) } }, updatedAt: { integerValue: 1 }, ...x } });
const yes = { fields: { assessment: { booleanValue: true } } }, no = { fields: { assessment: { booleanValue: false } } }, j = { fields: { json: { stringValue: "{}" } } };

test("rules", async () => {
  for (const [p, d] of [["content/navigator", j], ["content/assessment", j], ["entitlements/paid", yes], ["entitlements/refunded", no], ["revenus/r1", j]]) assert.equal(await call(p, "owner", d), 200);
  const paid = tok("paid"), free = tok("free"), anon = tok("anon", "anonymous"), ref = tok("refunded");
  const t = async (want, ...a) => assert.equal(await call(...a), want, a[0] + " " + (a[1] ? JSON.parse(Buffer.from(a[1].split(".")[1], "base64url")).sub : "visitor"));
  await t(200, "content/navigator", free); await t(403, "content/navigator"); await t(403, "content/navigator", anon);
  await t(200, "content/assessment", paid); await t(200, "content/assessment", free); for (const x of [anon, undefined]) await t(403, "content/assessment", x);
  await t(403, "entitlements/free", free, yes); await t(403, "entitlements/refunded", ref, yes); await t(403, "entitlements/paid", free); await t(200, "entitlements/paid", paid);
  await t(200, "profiles/paid", paid, prof()); await t(200, "profiles/free", free, prof()); await t(403, "profiles/paid", free); await t(403, "profiles/paid", paid, prof(17)); await t(403, "profiles/paid", paid, prof(1, { x: yes.fields.assessment }));
  for (const x of [paid, free, anon, undefined]) await t(403, "revenus/r1", x);
  await t(403, "content/navigator", paid, j);
});
