# Car Browser

Week 1 task — a single page where you can search, filter and sort a list of
rental cars.

## How to run

```bash
npm install
npm run dev
```

It'll print a local URL (usually `http://localhost:5173`), open that.

## What's implemented

- Search box that filters by car name (case-insensitive), debounced 300ms
  myself (no library).
- Filters: Transmission (Automatic/Manual/All), Type (Economy/Sedan/SUV/
  Luxury/All), and an "Available only" toggle. They combine with AND —
  turning on more filters only narrows the results.
- Sort by price, low to high or high to low.
- "Showing X of Y cars" counter that updates live.
- Empty state with a message and a Reset filters button when nothing
  matches.
- The URL always reflects the current search + filters + sort, so
  reloading the page brings back the exact same view.
- Back/Forward browser buttons also move through the filter history.

## Project structure

```
src/
  data/cars.json              the given dataset, values not changed
  hooks/useDebouncedValue.js   the debounce hook
  components/
    SearchBar.jsx / .module.css
    Filters.jsx / .module.css
    CarCard.jsx / .module.css
    CarGrid.jsx / .module.css
    ResultsCounter.jsx / .module.css
    EmptyState.jsx / .module.css
  App.jsx / App.module.css    all the search/filter/sort state + URL sync
  index.css                   global reset and CSS variables (colors etc.)
```

Styling is CSS Modules, so each component's classes stay scoped to that
component and don't clash with anything else.

More detail on the debounce and URL sync (why it's built this way) is in
`DECISIONS.md`.
