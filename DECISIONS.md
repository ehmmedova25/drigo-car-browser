# Decisions

## 1. Loading, error, and empty — how each triggers, and how Retry avoids stale UI

`useCars()` wraps `getCars()` in a small state machine:
`{status: 'loading' | 'success' | 'error', data, error}`, set to `'loading'`
the instant the effect runs, then resolved into `success` or `error`
depending on whether the fake API's ~800–1200ms timer rejects (~1 in 5
times). Both pages branch on `status` directly, so loading (skeleton cards),
error (red banner + Retry), and empty (filters matched nothing, only
reachable once `status === 'success'`) are mutually exclusive — never two at
once. `retry()` bumps a token in the effect's dependency array; React
re-runs the effect, resetting `status` to `'loading'` before the new request
starts, so there's no frame where the old error lingers. A `cancelled` flag
in the cleanup stops a slow, now-stale request from overwriting a newer
one's result.

## 2. Reaching the detail page, deep links, and unknown ids

Every `CarCard` wraps its image/title in a `<Link to={`/cars/${car.id}`}>`.
The detail page never receives the car through router state — it reads
`:id` from `useParams()` and looks it up in the same car list `CarsProvider`
already fetched (`cars.find(c => c.id === Number(id))`), so `/cars/6` in a
brand-new tab fetches independently and works identically. If the id isn't
in the array once loading finishes, that's not an error — it's a valid
"not found," so it renders `NotFound` instead of crashing.

## 3. Back restores the exact list view

The URL is the only place list state lives — there's no separate React
state that could drift from it. Filter/search/sort/page changes call
`setSearchParams(..., { replace: true })`, so browsing the list never
pushes new history entries; only clicking into `/cars/:id` does. That means
the list's last URL is sitting one entry back in history, filters intact.
The detail page's Back button calls `navigate(-1)`, landing exactly there.

## 4. Why `useReducer`

With one filter, separate `useState`s are fine. With eight (search,
transmission, types, seats, price min/max, available, favorites) plus page
and a compare-tray selection, every filter change has to do the same side
effect: reset page to 1, unless nothing actually changed. Scattering that
across nine `setX` calls is where bugs come from. `filtersReducer`
centralizes it once, in `applyChange` — adding a filter means one more
`case`, not one more place to remember the page-reset rule.

## 5. Loading with filters already in the URL

`useFiltersState` derives `state` from `useSearchParams()` via
`parseSearchParams` on every render — there's no separate copy to sync.
`parseSearchParams` validates as it parses (bad page → 1, unknown type
values dropped, non-numeric price → `null`), so a garbage URL degrades
instead of crashing. Dispatches use `setSearchParams`'s functional-updater
form, reading React Router's own previous params rather than a
closed-over `state`, which is what stops two same-tick dispatches (e.g. the
debounced search and price effects) from clobbering each other.

I hit a real version of this while building Reset: `useSearchParams` hands
back a new `setSearchParams` (so a new `dispatch`) on every URL change. The
debounced-fields effect had `dispatch` in its dependency array, so clicking
Reset made that effect re-fire immediately afterward — using the *old*
`debouncedPriceMax` (its own 300ms timer hadn't caught up to the just-cleared
input yet) — and it silently re-applied the stale price right after the
reset. Dropping `dispatch` from that effect's deps fixed it: the effect
should only re-run when the debounced values actually change, not when the
dispatcher's identity happens to churn.

## 6. With one more day

I'd add a `useCars.test.js` — the async hook is the one piece with no
direct test coverage (I tested it manually with a mocked `Math.random`
instead). Next would be extracting `CarListPage`'s block of `dispatch({...})`
inline handlers into named callbacks; it works but reads noisier than the
rest of the file.
