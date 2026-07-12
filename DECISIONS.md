# Decisions

## 1. Loading, error, and empty — how each triggers, and how Retry avoids stale UI

`useCars()` wraps `getCars()` in a `{status, data, error}` state machine,
`'loading'` the instant the effect runs, then `'success'` or `'error'`
depending on whether the fake API's ~800–1200ms timer rejects (~1 in 5
times). Both pages branch on `status`, so loading (skeleton cards), error
(red banner + Retry), and empty (filters matched nothing, only reachable
once `status === 'success'`) never overlap. `retry()` bumps a token in the
effect's deps, which re-runs it and resets `status` to `'loading'` before
the new request starts — no frame where the old error lingers. A `cancelled`
flag in the cleanup stops a stale request from overwriting a newer result.

## 2. Reaching the detail page, deep links, and unknown ids

`CarCard` wraps its image/title in a `<Link to={`/cars/${car.id}`}>`. The
detail page never receives the car through router state — it reads `:id`
from `useParams()` and finds it in the same list `CarsProvider` already
fetched (`cars.find(c => c.id === Number(id))`), so `/cars/6` in a brand-new
tab works identically to clicking a card. If the id isn't in the array once
loading finishes, that's a valid "not found," not an error, so it renders
`NotFound` instead of crashing.

## 3. Back restores the exact list view

The URL is the only place list state lives — there's no separate React
state that could drift from it. Filter/search/sort/page changes call
`setSearchParams(..., { replace: true })`, so browsing the list never
pushes new history entries; only clicking into `/cars/:id` does. That means
the list's last URL is sitting one entry back in history, filters intact.
The detail page's Back button calls `navigate(-1)`, landing exactly there.

## 4. Why `useReducer`

With one filter, separate `useState`s are fine. With eight (search,
transmission, types, seats, price min/max, available, favorites) plus page,
every filter change has to do the same thing on top of its own update: reset
page to 1, unless nothing actually changed. Scattering that across nine
`setX` calls is where it'd eventually get missed somewhere. `filtersReducer`
handles it once, in `applyChange` — a new filter is one more `case`, not one
more place to remember the page-reset rule.

One honest caveat: `filtersReducer` is a reducer (pure `(state, action) =>
state`, fully unit-tested), but I don't call React's `useReducer` hook on it
— `useFiltersState` dispatches into it through `useSearchParams` instead
(see Q5). I considered wiring it through `useReducer` directly, but that
hook keeps its own state internally, which means either the URL or the
reducer becomes a second copy that has to be kept in sync with the other —
exactly the bug class in the Reset story below. Keeping the URL as the only
copy and driving the reducer from `setSearchParams`'s updater avoided that
by construction, which mattered more to me than using the hook literally.

## 5. Loading with filters already in the URL

`useFiltersState` derives `state` from `useSearchParams()` via
`parseSearchParams` on every render — there's no separate copy to sync.
`parseSearchParams` validates as it parses (bad page → 1, unknown type
values dropped, non-numeric price → `null`), so a garbage URL degrades
instead of crashing. Dispatches use `setSearchParams`'s functional-updater
form, reading React Router's own previous params rather than a
closed-over `state`, which is what stops two same-tick dispatches (e.g. the
debounced search and price effects) from clobbering each other.

I actually hit a version of this bug while building Reset: `useSearchParams`
hands back a new `setSearchParams` (so a new `dispatch`) on every URL
change. The debounced-fields effect had `dispatch` in its dependency array,
so clicking Reset made it re-fire right afterward — using the *old*
`debouncedPriceMax`, since its own 300ms timer hadn't caught up to the
just-cleared input yet — and it quietly put the stale price back. Dropping
`dispatch` from that effect's deps fixed it: it should only re-run when the
debounced values change, not when the dispatcher's identity churns.

## 6. With one more day

I'd add a `useCars.test.js` — the async hook has no direct test coverage
(I tested it manually with a mocked `Math.random` instead). Next I'd extract
`CarListPage`'s inline `dispatch({...})` handlers into named callbacks;
it works but reads noisier than the rest of the file.
