# Decisions

## 1. How did your debounce work? What happens if the user keeps typing before the 300ms is up?

I wrote the debounce myself in `useDebouncedValue.js`. The idea: there's a
`debounced` state, and every time `value` (the text typed into the search box)
changes, a `useEffect` runs and sets a 300ms `setTimeout` that will update
`debounced` once it fires. The trick is in the cleanup function — the effect
returns `clearTimeout`. React calls the previous effect's cleanup before
running a new one, so the moment the user types the next letter, the earlier
timer gets cancelled and a new one starts. In practice this means `debounced`
never changes while you're actively typing — it only "catches up" once there's
a 300ms gap with no new keystrokes. One small addition: when the search box
gets cleared (by hand, or via the Reset button), there's nothing left to wait
for, so I apply that change immediately instead of sitting through the 300ms.

## 2. Where does your filter state "live" in the component tree, and why there and not somewhere else?

All of it lives in `App.jsx` — search text, transmission, type, available-only,
sort. Every other component (SearchBar, Filters, CarCard, etc.) has no state
of its own, they just receive props and render. The reason is simple: the
results count, which cars show up, and the URL itself all depend on the exact
same values at the exact same time. If I kept the state inside, say, the
Filters component, the results counter or the URL-sync effect still couldn't
reach it — I'd end up lifting it up to App anyway. So it made more sense to
just start there.

## 3. Walk through, step by step, what happens when the page loads with filters already present in the URL.

`readStateFromUrl()` reads the URL's query string and returns an object with
the filter values. I call this inside `useMemo(() => readStateFromUrl(), [])`
so it only runs once, and I pass that result straight in as the initial value
for each `useState` (`useState(initial.search)`, etc.). So by the time the
component renders for the first time, it's already "born" with the values from
the URL — there's no moment where it shows everything and then filters it
afterward. From there it's just the normal flow: `filteredCars` is computed
from that initial state, and the grid shows the correct result right away.

## 4. If you had one more day, what is the first thing you'd refactor, and why?

I'd pull the URL-sync part (the two `useEffect`s, `readStateFromUrl`,
`buildSearchParams`) out into its own hook, something like `useUrlState`. Right
now it's the densest part of `App.jsx` and it's tied to every single filter
value, which makes it a bit harder to read. As its own hook, `App.jsx` would
only have to deal with filtering and sorting, and the URL part could be tested
on its own and reused elsewhere.
