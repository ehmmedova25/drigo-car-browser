export const ALLOWED = {
  transmissions: ['All', 'Automatic', 'Manual'],
  types: ['Economy', 'Sedan', 'SUV', 'Luxury'],
  seats: [5, 7],
  sorts: ['none', 'price-asc', 'price-desc', 'name-asc', 'name-desc'],
};

export const MAX_COMPARE = 3;

export const DEFAULTS = {
  search: '',
  transmission: 'All',
  types: [],
  availableOnly: false,
  seats: 'All',
  priceMin: null,
  priceMax: null,
  sort: 'none',
  favoritesOnly: false,
  page: 1,
  compareIds: [],
};

function arraysEqual(a, b) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

function isSameFilters(a, b) {
  return (
    a.search === b.search &&
    a.transmission === b.transmission &&
    a.availableOnly === b.availableOnly &&
    a.seats === b.seats &&
    a.priceMin === b.priceMin &&
    a.priceMax === b.priceMax &&
    a.sort === b.sort &&
    a.favoritesOnly === b.favoritesOnly &&
    arraysEqual(a.types, b.types)
  );
}

// Any change to search/filters/sort resets the page back to 1. A no-op
// change (e.g. re-picking the already-active sort) returns the same state
// reference so it doesn't spuriously reset the page or trigger a URL write.
function applyChange(state, partial) {
  const candidate = { ...state, ...partial };
  if (isSameFilters(state, candidate)) return state;
  return { ...candidate, page: 1 };
}

export function filtersReducer(state, action) {
  switch (action.type) {
    case 'SET_DEBOUNCED_FILTERS': {
      let { priceMin, priceMax } = action;
      if (priceMin != null && priceMax != null && priceMin > priceMax) {
        [priceMin, priceMax] = [priceMax, priceMin];
      }
      return applyChange(state, { search: action.search, priceMin, priceMax });
    }
    case 'SET_TRANSMISSION':
      return applyChange(state, { transmission: action.value });
    case 'TOGGLE_TYPE': {
      const types = state.types.includes(action.value)
        ? state.types.filter((type) => type !== action.value)
        : [...state.types, action.value];
      return applyChange(state, { types });
    }
    case 'SET_AVAILABLE_ONLY':
      return applyChange(state, { availableOnly: action.value });
    case 'SET_SEATS':
      return applyChange(state, { seats: action.value });
    case 'SET_SORT':
      return applyChange(state, { sort: action.value });
    case 'SET_FAVORITES_ONLY':
      return applyChange(state, { favoritesOnly: action.value });
    case 'SET_PAGE':
      return state.page === action.value ? state : { ...state, page: action.value };
    // Compare-tray selection is independent of filtering/sorting/pagination,
    // so it deliberately does not go through applyChange — selecting a car
    // to compare must never reset the page the user is looking at.
    case 'TOGGLE_COMPARE': {
      const inTray = state.compareIds.includes(action.value);
      if (inTray) {
        return { ...state, compareIds: state.compareIds.filter((id) => id !== action.value) };
      }
      if (state.compareIds.length >= MAX_COMPARE) return state;
      return { ...state, compareIds: [...state.compareIds, action.value] };
    }
    case 'CLEAR_COMPARE':
      return state.compareIds.length === 0 ? state : { ...state, compareIds: [] };
    case 'RESET':
      return { ...DEFAULTS };
    default:
      return state;
  }
}

function parsePage(raw) {
  const page = Number.parseInt(raw ?? '', 10);
  return Number.isInteger(page) && page >= 1 ? page : DEFAULTS.page;
}

function parseSeats(raw) {
  if (raw == null) return DEFAULTS.seats;
  const seats = Number(raw);
  return ALLOWED.seats.includes(seats) ? seats : DEFAULTS.seats;
}

function parsePrice(raw) {
  if (raw == null) return null;
  const price = Number(raw);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

function parseCompareIds(raw) {
  const ids = raw
    .map((value) => Number.parseInt(value, 10))
    .filter((id) => Number.isInteger(id) && id > 0);
  return [...new Set(ids)].slice(0, MAX_COMPARE);
}

export function parseSearchParams(searchParams) {
  const transmission = searchParams.get('transmission');
  const sort = searchParams.get('sort');
  const types = [...new Set(searchParams.getAll('type'))].filter((type) => ALLOWED.types.includes(type));

  let priceMin = parsePrice(searchParams.get('priceMin'));
  let priceMax = parsePrice(searchParams.get('priceMax'));
  if (priceMin != null && priceMax != null && priceMin > priceMax) {
    [priceMin, priceMax] = [priceMax, priceMin];
  }

  return {
    search: searchParams.get('q') ?? DEFAULTS.search,
    transmission: ALLOWED.transmissions.includes(transmission) ? transmission : DEFAULTS.transmission,
    types,
    availableOnly: searchParams.get('available') === 'true',
    seats: parseSeats(searchParams.get('seats')),
    priceMin,
    priceMax,
    sort: ALLOWED.sorts.includes(sort) ? sort : DEFAULTS.sort,
    favoritesOnly: searchParams.get('favorites') === 'true',
    page: parsePage(searchParams.get('page')),
    compareIds: parseCompareIds(searchParams.getAll('compare')),
  };
}

export function toSearchParams(state) {
  const params = new URLSearchParams();
  if (state.search) params.set('q', state.search);
  if (state.transmission !== DEFAULTS.transmission) params.set('transmission', state.transmission);
  for (const type of state.types) params.append('type', type);
  if (state.availableOnly) params.set('available', 'true');
  if (state.seats !== DEFAULTS.seats) params.set('seats', String(state.seats));
  if (state.priceMin != null) params.set('priceMin', String(state.priceMin));
  if (state.priceMax != null) params.set('priceMax', String(state.priceMax));
  if (state.sort !== DEFAULTS.sort) params.set('sort', state.sort);
  if (state.favoritesOnly) params.set('favorites', 'true');
  if (state.page !== DEFAULTS.page) params.set('page', String(state.page));
  for (const id of state.compareIds) params.append('compare', String(id));
  return params;
}
