# Culture Navigator (Bridgia Mediation)

Helps people do business between countries. **Navigator**: compare two business cultures on eight dimensions.
**Assessment**: 16 questions, a profile and the closest countries. **Experiences**: anonymised mediation cases (Claude version only).

| | Website (app.consult-gherio.fr) | Claude artifact |
|---|---|---|
| Access | Any Google account. The assessment needs a one-time Stripe payment, for lifetime access. | People the owner shares it with |
| Content | Firestore `content/*`, protected by `firestore.rules` | `data.js` in the artifact |
| Experiences, Hofstede scores | No | Yes |

- `index.html`, `app.js`: page and logic, shared by both. `auth.js`: website sign-in, content and payment.
- `functions/`: price, checkout and Stripe webhook. Only the webhook grants access. A full refund removes it.
- `setup.sh`: one-time setup, run in Google Cloud Shell. `tools/seed.js`: uploads `content.json`.
- **This repository is public. Never commit `data.js` or `content.json`.** The master copy of `data.js` is the file in the
  Claude artifact. After changing it, run `node tools/export-content.js`, then upload with `tools/seed.js`.
- Look: the "Bridgia Mediation Design System" artifact.
- Artifact slug: `db954342-2c4d-4ea5-8d71-81f98c22ccd0`

Tests (Firestore emulator, Java 11 or later):
`cd functions && npm ci && cd .. && npx firebase-tools@14 emulators:exec --only firestore "cd functions && npm test"`

## Adding a mediation experience

Experiences live in the artifact's database, not in this repository: never commit case details here.
When the user shares one in a Claude conversation:

1. **Anonymise.** Remove names, employers, towns, exact dates and any detail that could identify a party.
   If the parties' agreement to anonymised use is not stated, ask before writing.
2. **Use only what was shared.** Leave a field out when it was not covered. Do not invent an outcome or a lesson.
3. Write it with `db_write` to `experiences/<short-slug>`. The open app updates by itself.
4. Tell the user what was removed, and which dimensions were tagged.

```json
{
  "title": "Short neutral title",
  "date": "2026-12",
  "setting": "Negotiation | Contract | Supplier | Joint project | Merger | International team",
  "cultures": ["FR", "EG"],
  "dims": ["disagreeing", "trusting"],
  "tension": "The visible conflict",
  "underneath": "The cultural misunderstanding underneath",
  "intervention": "What the mediator did that helped",
  "outcome": "agreement | partial | none | ongoing",
  "outcomeNote": "One sentence",
  "lesson": "One or two sentences another mediator can reuse",
  "scenario": {
    "situation": "The moment before the mediator acted",
    "question": "What would you do?",
    "options": [{"text": "...", "fit": "strong | partial | risky", "why": "..."}]
  }
}
```

`cultures` takes the country codes in `data.js`, or free text for other cultures (a profession, a region).
`dims`: communicating, feedback, persuading, leading, deciding, trusting, disagreeing, scheduling.
`scenario` is optional. Experiences add advice and practice cases; they never change a country's position.
