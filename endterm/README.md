# PawMatch – Shelter Compatibility & Visit Booking (React end-term project)

Adopters describe their home and lifestyle (home type, children, other pets, allergies, activity, experience). The app scores 120+ real shelter animals for compatibility and explains each score. Adopters shortlist animals and book visit slots under shelter booking rules (closed days, time slots, limits), record their decision after a visit, and track everything on a personal dashboard. It is an installable PWA and works offline.

- Deployed app: `https://asylzhann.github.io/React/end-term/`
- Repository: `https://github.com/Asylzhann/React` (folder `end-term/`)

## Features
- **Pets (primary entity):** 120 generated pets (dogs, cats, rabbits, guinea pigs) in 3 shelters. API-level search (name, breed, trait), 6 filters (species, size, age group, gender, shelter, good with kids, hypoallergenic), 6 sort orders including "Best match for me", pagination with page size 6 / 12 / 24.
- **Match score:** 0–100 for every pet, with "why it fits" and "things to consider". Computed by the API from the adopter profile.
- **Adopter profile:** guests keep it in the browser (temporary); logged-in users keep it in Firestore.
- **Visits (secondary entity, full CRUD):** book, reschedule, cancel. Booking rules: at least 1 day ahead, at most 30 days ahead, closed on Mondays, fixed time slots, no time clash, one upcoming visit per pet, at most 3 upcoming visits. Validation, loading, error and success feedback.
- **Visit decision (business feature):** after a visit the adopter records "adopted", "still thinking" or "not a good fit" (a reason is required for "not a fit"). A final decision also removes the pet from the shortlist: two Firestore collections change together, and the dashboard shows the decisions.
- **Shortlist:** add / remove pets; saved per user.
- **Dashboard (interactive):** 4 catalogue statistics and your own stats (upcoming and past visits, shortlist, pets adopted, profile). Tab buttons switch the catalogue breakdown (species / size / age / gender / shelter) and your breakdown (visits by species or shelter, decisions, shortlist). Rows link to the filtered pet list.
- **Authentication:** Firebase email/password and Google. Email check, password confirmation, rules (8+ characters, a number, a special character). Persistent session, protected routes, profile page.
- **PWA:** manifest, service worker, precached shell, cache-first static assets, stale-while-revalidate pet data, offline page, online/offline indicator, install button, update prompt.

## Pages
`/` Home · `/about` · `/pets` list · `/pets/:id` details · `/match` · `/dashboard` · `/visits` (login) · `/profile` (login) · `/login` · `/signup` · `/offline` · `*` 404. All pages except Home are lazy-loaded.

## Setup
```
npm install
cp .env.example .env.local      # fill in the Firebase values
npm run dev                     # generates public/pets.json the first time
```
`npm run build && npm run preview` tests the PWA (the service worker is off in dev). `npm run seed` regenerates the pets (seeded, so the result is always the same).

### Environment variables (`.env.local`, never committed)
| Name | What it is |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web app API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | storage bucket (not used) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | sender id |
| `VITE_FIREBASE_APP_ID` | web app id |

### Firebase setup
1. Authentication → Sign-in method: enable **Email/Password** and **Google**. Add `asylzhann.github.io` to Authorized domains.
2. Firestore Database → create a database.
3. Firestore → Rules: paste `firestore.rules` and publish (a user can read and write only `users/{their uid}/…`).

### Deploy (GitHub Pages)
```
npm run deploy      # builds and publishes to the end-term/ folder of gh-pages (other projects untouched)
```
Deploy from the machine that has `.env.local`: its values are read at build time.

## API documentation
The fake API (`src/api/petsApi.js`) returns Promises, answers after a random delay (300–1500 ms) and fails 3% of the time (`src/api/settings.js`). Only `src/services/petService.js` calls it.

| Function | Query parameters | Answer |
|---|---|---|
| `getPets(query)` | `search`, `species`, `size`, `ageGroup`, `gender`, `shelter`, `goodWithKids=1`, `hypoallergenic=1`, `sort` (`name`, `name-desc`, `age`, `age-desc`, `newest`, `match`), `page`, `limit` (max 50), profile: `me_home`, `me_kids`, `me_pets`, `me_allergies`, `me_activity`, `me_experience` | `{ data, total, page, limit, totalPages }`; items are summaries, with `match` when a profile is sent |
| `getPet(id, query)` | profile parameters | the full pet with `match: { score, good[], concerns[] }`; rejects `Item not found` for a missing or invalid id |
| `getFacets()` | – | `{ total, species, sizes, ageGroups, genders, shelters, goodWithKids, hypoallergenic }` with counts |

Pet: `{ id, name, species, breed, gender, ageYears, ageGroup, size, energy (1-5), goodWithKids, goodWithPets, hypoallergenic, trained, vaccinated, shelter, arrivedOn, traits[], description }`.

Match score: starts at 100; −30 children and pet not good with kids; −20 other pets and pet not good with pets; −25 allergies and pet not hypoallergenic; apartment: −15 large, −5 medium; −8 per point of energy difference; −10 untrained pet for a first-time owner. Limited to 0–100.

Firestore data (`src/services/userDataService.js`):
```
users/{uid}/profile/main       { home, kids, otherPets, allergies, activity, experience }
users/{uid}/visits/{id}        { petId, petName, species, shelter, date, time, note, createdAt, outcome?, outcomeNote?, decidedAt? }
users/{uid}/shortlist/{petId}  { name, species, breed, shelter, savedAt }
```

## Architecture
```
src/
  api/          fake pets API
  services/     petService, userDataService (Firestore), authService
  store/        Redux Toolkit: pets, visits, shortlist, profile, notices + selectors
  hooks/        useDebounce, usePets (+usePet, useFacets), useProfile, useVisits, useBooking,
                useShortlist, usePersistedState, useRefreshOnReconnect
  context/      AuthContext, PwaContext
  components/   reusable UI
  pages/        one file per page
  utils/        pure helpers: query, matching, visit rules, validation, formatting
```
- **State:** Redux Toolkit holds shared data; auth is a React context; temporary UI state is local `useState`.
- **Search settings** live only in the URL (`useSearchParams`). A list is requested again only when the query changes; an older answer never overwrites a newer one (`requestId`).
- **No direct `localStorage` in components:** only the `usePersistedState` hook (guest page size and guest profile).
- Per-user slices clear on logout (`userLoggedOut`) and reload from Firestore on login.

## Custom hooks
`useDebounce` (debounce), `usePets` / `usePet` / `useFacets` (data fetching), `useBooking` (business logic), `useVisits`, `useShortlist`, `useProfile`, `usePersistedState`, `useRefreshOnReconnect`.
