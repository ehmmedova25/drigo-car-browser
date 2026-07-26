# Decisions

## Week 3

### 1. Mock data layer

`src/api/mockApi.js` is the one module: `getCars(query)`, `getCar(id)`,
`getBookings(userEmail)`, `createBooking(data)`, `cancelBooking(id)`. Every
call is wrapped by a `simulate(work)` helper — it awaits a random 600–1200ms
delay, then has a 12% chance to `throw` before running `work()`, so latency
and failure are consistent across all five without repeating the
`setTimeout`/reject boilerplate five times. `getCars` does filtering,
sorting, and pagination itself (reusing `filterCars`/`sortCars` from Week 2)
and returns `{ items, total, page, pageSize }`, like a real paged endpoint
would. Bookings persist in `localStorage` (`readBookings`/`writeBookings`),
seeded once from `bookings.json` the first time nothing's there yet.

### 2. Avoiding stale results

`useCarsQuery` keys its fetch effect off `JSON.stringify(query)` and tags
each call with an incrementing `requestId`; a response is only applied if
`requestId` still matches the latest one issued. Concrete race: you type
"b", then quickly "bm". The "b" request's random delay happens to land at
1100ms; the "bm" request's lands at 650ms. Without the guard, "bm"'s
correct results would render first, then "b"'s stale results would arrive
100ms later and silently overwrite them — you'd see fewer/wrong cars for a
search you already changed. The `requestId` check throws that late "b"
response away instead.

### 3. Caching + invalidation

`src/lib/requestCache.js` is a tiny hand-rolled `Map` wrapper
(get/set/delete/clear, no TTL). `mockApi.js` keeps two of them —
`carsListCache` keyed by the query, `carDetailCache` keyed by id — and
exposes `peekCars`/`peekCar` for a synchronous, no-network read. The hooks
check that on every query/id change: a cache hit renders immediately, and
the underlying fetch still runs and revalidates in the background either
way. `createBooking`/`cancelBooking` call `invalidateCarCaches(carId)` on
success, which clears the *entire* list cache (a booking can change what an
`availableOnly` filter should return, and I'm not tracking which cached
queries depend on which car) and drops that one car's detail entry.

### 4. Overlap / availability

`src/lib/bookingOverlap.js`, a pure function: two ranges conflict if
`startA <= endB && startB <= endA`. Touching boundaries count (someone
returning a car on the 24th and someone else starting on the 24th is still
a conflict for one physical car). It lives outside the API and outside the
UI on purpose — `createBooking` calls it server-side (the real
enforcement), and `bookingValidation.js`'s `validateDateRange` calls the
same function client-side to preview the same rule before submitting,
without letting the two definitions drift apart.

### 5. App state vs. URL

Context + `useReducer`, three of them: `AuthProvider` (signed-in user),
`ToastProvider` (notifications), `BookingsProvider` (the current user's
bookings, with optimistic create/cancel). I didn't reach for Zustand/Redux
Toolkit — three small, independent reducers, each with one obvious owner,
didn't need a shared store. The browse view's search/filters/sort/page stay
in the URL exactly like Week 2; the three above are things the URL has no
natural place for (who's signed in isn't a "view" of anything shareable).

### 6. Protected route + return-to

`RequireAuth` checks `useAuth().user`; if there isn't one, it
`<Navigate to="/sign-in" state={{ from: location }} replace />` —
stashed in router state, not the URL, so it doesn't leak into query params.
`SignInPage` reads `location.state?.from?.pathname` after a successful
sign-in and navigates there (falling back to `/` if it was opened
directly). Covered end-to-end in `RequireAuth.test.jsx`.

### 7. Accessibility + performance

Accessibility: every page that isn't reached via a route param change
focuses its own heading/container on mount (`tabIndex={-1}` + a
`useEffect`); `CarDetailPage` keys that effect on `id` specifically, since
navigating from one car to another reuses the same component instance and
a mount-only effect would miss it. Performance: I watched a revisited
filter/page in dev tools — before the cache (commit `874cc5f`'s
`useCarsQuery` predecessor), going back to a previously-seen page always
re-ran the full 600–1200ms simulated delay with the "updating…" indicator
showing the whole time; after wiring `peekCars` in, the same revisit
renders the cached page instantly and the indicator disappears within a
frame, with the real request still finishing invisibly behind it.

### 8. With three more days

`BookingWizardPage.jsx` is one component doing all three steps' rendering
inline; I'd split it into `DatesStep`/`DriverStep`/`ReviewStep` so each is
readable and testable on its own, same complaint I had about
`CarListPage` in Week 2. The most important test I'd add: an integration
test that drives the wizard onto dates that already overlap a seeded
booking and asserts the inline conflict message — the overlap rule itself
is unit-tested, but the full UI path for a *rejected* booking currently
isn't exercised end-to-end the way the successful path is.

### Stretch: availability calendar + editing a booking

Added both optional stretch items after the core checklist was solid.
`DateRangePicker` got a `readOnly` mode (every day disabled, no selection,
but open days styled normally instead of looking greyed-out) and is reused
on the car detail page to show booked ranges — no new component needed.
Editing a booking (`EditBookingDialog`) reuses the same calendar and
`validateDateRange`, pre-filled with the booking's current dates and
excluding the booking itself from its own overlap check
(`findOverlappingBooking`'s `excludeId`) — otherwise its current range
would look like a conflict with itself. It calls a new
`mockApi.updateBooking(id, dates)` (same overlap-check-then-write shape as
`createBooking`) through `BookingsProvider.updateBooking`, which is
optimistic with rollback like create/cancel already are, and shows a
"Checking availability…" indicator while `useCarBookings` revalidates in
the background rather than hiding the calendar. Manually testing this
surfaced a real gap — the dialog had no way to retry a failed availability
check — which I fixed rather than leaving as a known issue.

## Week 2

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
