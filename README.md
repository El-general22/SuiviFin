# Culture Navigator (Bridgia Mediation)

A claude.ai artifact with three parts: **Navigator** (compare two cultures on eight dimensions),
**Assessment** (16-question self-assessment, plus practice cases) and **Experiences** (anonymised mediation cases).

- `index.html`: page and logic. `data.js`: dimensions, country estimates, questions. `logo.png`: Bridgia logo.
- Look: the "Bridgia Mediation Design System" artifact.
- The same files can be served as a website (`CNAME`). There, the experiences database is unavailable and answers stay in the browser.
- `auth.js`: Google sign-in for the website, through Firebase project `suivi-financier-695df`. It hides the page but does not protect the files, which are public.
- `data.js` here has no Hofstede scores. The Claude artifact keeps its own copy with them: do not overwrite it with this one.
- Artifact slug: `db954342-2c4d-4ea5-8d71-81f98c22ccd0`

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
  "setting": "Workplace | Family | Community | Institution",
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
