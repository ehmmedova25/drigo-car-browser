# Car Browser

Week 2 task — the Week 1 car browser turned into something closer to a real
product: an async fake API with real loading/error/empty states, a
deep-linkable detail page per car, richer filters, pagination, extended
sort, and localStorage-persisted favorites. The whole visible view (search,
filters, sort, page) round-trips through the URL, including a trip into a
detail page and back.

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

Runs the Vitest suite once (pure filter/sort logic, the URL reducer, and
the debounce hook) and exits — this is what a clean clone needs to pass.

## What's implemented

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
    cars.json              the given dataset, values not changed
    carPhotos.js            id -> local image path
  api/carsApi.js            fake network call (delay + random failure)
  lib/carFilters.js         pure filter/sort functions (+ tests)
  state/filtersReducer.js   pure reducer + URL <-> state (parse/serialize) (+ tests)
  hooks/
    useCars.js               async state machine around carsApi
    useFiltersState.js       wires the reducer to React Router's useSearchParams
    useFavorites.js          localStorage-backed favorites
    useDebounce.js           shared debounce hook (+ tests)
  context/CarsProvider.jsx  fetches the car list once, shares it with both pages
  pages/
    CarListPage.jsx           search/filters/grid/pagination/compare tray
    CarDetailPage.jsx         single car, deep-linkable
    ComparePage.jsx           standalone /compare?ids= side-by-side view
    NotFound.jsx               404 / bad id
  components/                SearchBar, Filters, CarCard, CarGrid, Pagination,
                              PriceRangeInput, FavoriteButton, CompareTray,
                              SkeletonCard, CardGridSkeleton, LoadingState,
                              ErrorState, EmptyState, ResultsCounter
  App.jsx / main.jsx          routes + BrowserRouter
```

Styling is CSS Modules throughout, same as Week 1. No UI component library,
no data-fetching library — the async layer, debounce, and URL state are all
hand-written.

The reasoning behind the trickier parts (the async/retry flow, how the URL
survives the detail page round trip, why `useReducer`) is in
`DECISIONS.md`.
