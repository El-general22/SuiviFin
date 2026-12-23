#!/usr/bin/env bash
# One-time setup of the website's protected content and payment. Run it in Google Cloud Shell. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")"
P=suivi-financier-695df
FB="npx -y firebase-tools@14"
[ -f content.json ] || { echo "Upload content.json into $(pwd) first."; exit 1; }
cat <<T

This will, in Firebase project $P:
  1. replace the Firestore security rules. Browsers lose all access to the old finance records.
     The records are not deleted, and you still see them in the Firebase console.
  2. upload the protected content
  3. optionally, set up payment (Stripe keys and functions). Skipped unless you say yes below.
T
read -rp "Type yes to continue: " ok; [ "$ok" = yes ] || exit 1
gcloud config set project "$P" >/dev/null
$FB projects:list >/dev/null 2>&1 || $FB login --no-localhost
$FB deploy --only firestore:rules --project "$P"
TOKEN=$(gcloud auth print-access-token) node tools/seed.js
read -rp "Set up payment now? Type yes, or press Enter to skip: " pay
if [ "$pay" = yes ]; then
read -rp "Stripe price ID (starts with price_): " price
[[ "$price" == price_* ]] || { echo "That is not a price ID."; exit 1; }
echo "PRICE_ID=$price" > "functions/.env.$P"
echo "Stripe secret key (sk_test_... while testing). Nothing shows as you paste:"
$FB functions:secrets:set STRIPE_KEY --project "$P"
echo "Stripe webhook signing secret (whsec_...). Nothing shows as you paste:"
$FB functions:secrets:set STRIPE_WEBHOOK_SECRET --project "$P"
(cd functions && npm ci --no-audit --no-fund)
$FB deploy --only functions --project "$P"
fi
echo; echo "Done. Tell Claude that setup finished, so the website can be switched over."
