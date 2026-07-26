# Car Browser

Week 3 task — the Week 2 car browser turned into a small rental platform.
Cars are served through a self-contained mock data layer (async, with
delay + occasional failure, no real backend); a signed-in user can book a
car for a date range, see their bookings, and cancel them. Filtering,
sorting, and pagination now run through that mock layer instead of over
the full list client-side.

## How to run

```bash
npm install
npm run dev
```

It'll print a local URL (usually `http://localhost:5173`), open that.

## How to run the tests

```bash
npm test
```

Runs the Vitest suite once (unit tests for the pure logic — overlap,
pricing, validation, the URL reducer, the two caches — plus two
integration tests: the full booking flow and the protected-route redirect)
and exits — this is what a clean clone needs to pass.

## Week 3 additions

- **Mock data layer** (`src/api/mockApi.js`) — `getCars(query)`, `getCar(id)`,
  `getBookings(userEmail)`, `createBooking(data)`, `cancelBooking(id)`, all
  routed through one `simulate()` helper (600–1200ms delay, 12% failure
  rate). Bookings persist in `localStorage`, seeded from `bookings.json` on
  first read.
- **Server-driven browsing** — `getCars` does filtering/sorting/pagination
  itself and returns `{ items, total, page, pageSize }`; `CarListPage`
  renders whatever comes back rather than slicing a fetched-once array.
- **No stale results** — `useCarsQuery`/`useCar` key their fetch effects off
  a serialized query/id and tag requests with an incrementing id, so a
  slow, out-of-order response never overwrites a newer one.
- **Caching + invalidation** — a hand-rolled in-memory cache
  (`src/lib/requestCache.js`) lets a previously-seen page/car render
  instantly while it revalidates in the background; booking
  create/cancel invalidate the affected entries.
- **Booking wizard** (`/cars/:id/book`, protected) — dates → driver details
  → review, with a hand-built calendar date-range picker
  (`src/components/DateRangePicker.jsx`), live price
  (`src/lib/pricing.js`), and validation (`src/lib/bookingValidation.js`).
- **Overlap rule** (`src/lib/bookingOverlap.js`) — pure, unit-tested;
  enforced server-side in `createBooking` and previewed client-side in the
  wizard.
- **Sign-in + protected routes** — mock name/email sign-in
  (`src/context/AuthProvider.jsx`), `RequireAuth` redirects an
  unauthenticated visitor to `/sign-in` and back to where they were headed.
- **My Bookings** (`/bookings`, protected) — Upcoming/Past split, cancel
  with a hand-built confirm dialog, optimistic removal with rollback.
- **App state** — `AuthProvider`/`ToastProvider`/`BookingsProvider`
  (Context + `useReducer`) for the signed-in user, toasts, and bookings;
  the browse view's filters stay in the URL as before.
- **Toasts + error boundary** — a hand-built toast system for
  success/error feedback, and a global error boundary
  (`src/components/ErrorBoundary.jsx`).

### Stretch

- **Availability calendar on the car detail page** — `DateRangePicker` gets
  a `readOnly` mode (every day disabled, no selection) and is reused there
  to show booked ranges, fed by the same `useCarBookings` hook the wizard
  uses.
- **Edit an existing booking's dates** — `EditBookingDialog`
  (`src/components/EditBookingDialog.jsx`), reachable from My Bookings.
  Same calendar/validation as the wizard, with the booking's own current
  dates excluded from its own overlap check. Shows a background
  "Checking availability…" indicator while it revalidates, backed by
  `BookingsProvider.updateBooking` (optimistic, with rollback) and
  `mockApi.updateBooking`.

See `DECISIONS.md` for the reasoning behind the trickier parts (the race
condition the stale-result guard fixes, the cache invalidation strategy,
the overlap rule, the state split).

## What's implemented (Week 2)

- **Async data layer** — `src/api/carsApi.js` fakes a network call:
  800–1200ms delay, ~1 in 5 chance of rejecting. `src/hooks/useCars.js`
  wraps it with a `loading` / `error` / `data` state machine and a `retry()`
  that re-runs the load. Loading (skeleton cards), error (message + Retry),
  and empty (filters matched nothing) are three separately styled states —
  not the same box with different text.
- **Detail route** — `/cars/:id` via React Router. Pasting `/cars/6`
  straight into a fresh tab loads that car directly (the detail page fetches
  from the same shared car list, not from state handed off by the list
  page). An unknown id shows a clean "not found", not a crash.
- **Back preserves the view** — going from a car's detail page back to the
  list restores the exact search + filters + sort + page you left behind.
  See `DECISIONS.md` for how.
- **Filters, still AND, still in the URL** — Transmission, multi-select
  Type (checkboxes), Seats, a hand-built Price range (min/max inputs), and
  Available-only. Every one of them narrows the result set together and is
  reflected in the URL.
- **Debounced inputs** — Search and both price inputs go through one shared
  `useDebounce` hook (`src/hooks/useDebounce.js`), 300ms, hand-rolled.
- **Pagination** — 6 cars per page, current page in `?page=`. Changing any
  filter or the search resets to page 1. An out-of-range page (e.g. after a
  filter narrows the results) gets clamped instead of showing a blank page.
- **Sort** — Price low→high / high→low, Name A→Z / Z→A. Lives in the URL.
- **Favorites** — a star toggle on every card and on the detail page,
  persisted to `localStorage` and kept in sync between the two. A
  "Favorites only" toggle narrows the list to just those.
- **State** — `useReducer` (`src/state/filtersReducer.js`) owns
  search/filters/sort/page as one unit; the visible list is derived with
  `useMemo`. The actual filtering and sorting logic lives in plain,
  no-React functions (`src/lib/carFilters.js`) so it's directly testable.
- **Tests** — Vitest, `npm test`. Covers the pure filter function (AND
  logic), the sort function, the URL reducer (page reset, garbage-param
  handling, round-tripping), and the debounce hook.

### Stretch

- **Compare tray** — star up to 3 cars for comparison (a "Compare" checkbox
  on each card); a floating tray shows the picks and links to `/compare?ids=1,4,9`,
  a standalone, shareable side-by-side view. The selection also lives in the
  list's own URL (`?compare=`) so it survives filtering/paging around.
- **Skeleton loading** — the list's loading state is a grid of shimmering
  card-shaped placeholders (`SkeletonCard`/`CardGridSkeleton`) instead of a
  spinner.

## Project structure

```
src/
  data/
    cars.json               the given dataset, values not changed
    bookings.json            seed bookings, values not changed
    carPhotos.js             id -> local image path
  api/mockApi.js             getCars/getCar/getBookings/createBooking/cancelBooking/
                              updateBooking (delay + random failure + localStorage + caching)
  lib/
    carFilters.js             pure filter/sort functions (+ tests)
    bookingOverlap.js          pure overlap check (+ tests)
    bookingValidation.js       date-range + driver validation (+ tests)
    pricing.js                 price calculation (+ tests)
    dateUtils.js                'YYYY-MM-DD' string helpers (+ tests)
    requestCache.js             hand-rolled in-memory cache (+ tests)
  state/
    filtersReducer.js          pure reducer + URL <-> state (+ tests)
    authReducer.js              sign-in/out (+ AuthProvider)
    toastReducer.js              toast list (+ tests, + ToastProvider)
    bookingsReducer.js           optimistic add/replace/remove/restore (+ tests)
  hooks/
    useCarsQuery.js             paginated list fetch, stale-guard + cache (+ tests)
    useCar.js / useCarBookings.js   single car / a car's bookings
    useFiltersState.js          wires the reducer to React Router's useSearchParams
    useFavorites.js / useDebounce.js
  context/
    CarsProvider.jsx            whole 12-car catalog (compare tray, /compare)
    AuthProvider.jsx / ToastProvider.jsx / BookingsProvider.jsx
  pages/
    CarListPage.jsx             search/filters/grid/pagination/compare tray
    CarDetailPage.jsx           single car, deep-linkable, "Book this car"
    ComparePage.jsx              standalone /compare?ids= side-by-side view
    SignInPage.jsx                mock sign-in, returns to the intended page
    BookingWizardPage.jsx        dates -> driver details -> review (+ integration test)
    MyBookingsPage.jsx            Upcoming/Past, cancel with confirm
    NotFound.jsx                  404 / bad id
  components/                  RequireAuth, DateRangePicker, ConfirmDialog,
                                EditBookingDialog, ToastViewport, ErrorBoundary,
                                AppHeader, SearchBar, Filters, CarCard, CarGrid,
                                Pagination, PriceRangeInput, FavoriteButton,
                                CompareTray, SkeletonCard, CardGridSkeleton,
                                LoadingState, ErrorState, EmptyState, ResultsCounter
  App.jsx / main.jsx            routes + providers + BrowserRouter + ErrorBoundary
```

Styling is CSS Modules throughout. No UI component library, no
data-fetching library — the mock data layer, cache, debounce, and URL
state are all hand-written.

The reasoning behind the trickier parts — the stale-result guard, the
cache/invalidation strategy, the overlap rule, the state split, the
protected-route flow — is in `DECISIONS.md`.
