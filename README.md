# UniPath

The programme finder for computer science master's programmes in Germany, Japan and the United Kingdom. 30 programmes and 10 scholarships, read live from the Supabase database.

## Run it

```bash
npm install
cp .env.example .env.local     # then fill in the two values below
npm run dev                    # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

Node 20 or newer.

## Configuration

Two environment variables, both non-secret, both from the Supabase dashboard under **Settings → API Keys**:

```
SUPABASE_URL=https://[project-ref].supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is designed to be public: it is what a browser sends, and the database's row-level security policies decide what it can reach. A visitor can read published programmes and scholarships. Nothing else. **The secret key must never appear in this project**, and the app never needs it.

If the variables are missing the app does not crash and does not fall back to stale data: every page shows an honest "the programme data is unavailable" panel with a retry.

## What is in here

```
app/
  layout.tsx                 header, footer, page shell
  page.tsx                   the finder: filters + programme cards
  loading.tsx                skeleton while a page loads
  error.tsx                  last-resort boundary for unexpected errors
  not-found.tsx              404 page
  compare/page.tsx           compare up to four programmes
  programmes/[slug]/page.tsx one programme, every field, with its source
components/
  FilterBar.tsx              the five filters (client component)
  ProgrammeCard.tsx          one card in the finder
  CompareTable.tsx           the comparison: a table on desktop, stacked blocks on phones
  Badge.tsx                  VERIFIED / NEEDS REVIEW badge and the deadline chip
  DataUnavailable.tsx        what a visitor sees when the database cannot be read
lib/
  supabase.ts                the only place that makes HTTP requests to Supabase
  data.ts                    THE data-access layer: queries, mapping, filtering
  types.ts                   the Programme shape the components use
  format.ts                  money, dates, "Not stated on official page"
  links.ts                   reads and writes the URL filters
```

## How the data layer works

`lib/data.ts` is the only file that knows where data lives. It runs one query per request (`programmes` with its university, country and English requirements embedded), maps each row to the `Programme` shape the components already use, and filters in memory. One query is right for 30 rows; when the set grows past a few hundred, move the filters into the query string and keep the function signatures.

Reads are uncached (`cache: 'no-store'`) so the finder shows what is in the database now. A 10 second timeout means a hung database produces the error panel rather than a page that never finishes.

## Data honesty

- A field the official page does not state reads **Not stated on official page**, and the card names the fields in a strip. Nothing is guessed or dropped.
- A programme that could not be fully confirmed keeps a **NEEDS REVIEW** badge, stays visible, and shows the reason from `reviewer_note`.
- Deadline state is worked out from today's date on every render: open with days left, closed, annual cycle with no year printed, or "not clear from the page". A closed deadline is never shown as open.
- The tuition ceiling uses one GBP figure per year, converted at ECB reference rates on 14 December 2026, printed in the app. A programme whose page states no tuition figure cannot be shown to fit under a ceiling; the finder says how many it hid and why.

## Known gaps

- No accounts, no saved shortlists, no application tracker yet. The database has the tables and the policies for them; the app does not use them.
- No search by name, only the five filters. No pagination (not needed at 30).
- No tests. The checks are the production build, the screenshots of every screen at 390px and 1280px, and a run against a deliberately unreachable database to confirm the error state.
- `degreeLevel` shows "Master's" because the database stores a degree level enum. The CSV's fuller wording ("Taught master's (MSc)") is not carried over.
- Deployment: this is a server-rendered Next app, so GitHub Pages cannot host it as it stands. Vercel's free Hobby tier or Netlify host it with no changes.
