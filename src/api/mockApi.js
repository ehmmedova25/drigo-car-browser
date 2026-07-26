import cars from '../data/cars.json';
import seedBookings from '../data/bookings.json';
import { filterCars, sortCars } from '../lib/carFilters';
import { findOverlappingBooking } from '../lib/bookingOverlap';
import { createCache } from '../lib/requestCache';

const MIN_DELAY_MS = 600;
const MAX_DELAY_MS = 1200;
const FAILURE_RATE = 0.12;
const DEFAULT_PAGE_SIZE = 6;
const BOOKINGS_STORAGE_KEY = 'drigo:bookings';

// Distinct from the generic simulated-server-hiccup Error, so the UI can
// tell "this id genuinely doesn't exist" apart from "try again".
export class NotFoundError extends Error {}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Every exported call goes through here so latency + the occasional failure
// are consistent, without every function re-implementing setTimeout/reject.
async function simulate(work, { failureRate = FAILURE_RATE } = {}) {
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
  await wait(delay);
  if (Math.random() < failureRate) {
    throw new Error('The server had a hiccup. Please try again.');
  }
  return work();
}

function readBookings() {
  const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
  if (raw == null) {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(seedBookings));
    return [...seedBookings];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [...seedBookings];
  }
}

function writeBookings(bookings) {
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
}

// Keyed by JSON.stringify(query) / String(id) — see peekCars/peekCar below
// for the synchronous, no-network read the UI uses to render a previously
// seen page instantly while it revalidates in the background.
const carsListCache = createCache();
const carDetailCache = createCache();

export function peekCars(query) {
  return carsListCache.get(JSON.stringify(query));
}

export function peekCar(id) {
  return carDetailCache.get(String(id));
}

// A booking changes what "available" means for its car, so anything cached
// about that car (and, conservatively, every cached list — a list result
// could be filtered to availableOnly) has to be treated as stale.
function invalidateCarCaches(carId) {
  carsListCache.clear();
  carDetailCache.delete(String(carId));
}

/**
 * query: { search, transmission, types, seats, priceMin, priceMax, availableOnly,
 *          favoritesOnly, favoriteIds (array of ids), sort, page, pageSize }
 * The whole query must be plain, JSON-serializable data — like it would be if
 * it went over the wire to a real server — so favoriteIds travels as an
 * array, not the Set the UI keeps it in.
 * Filtering/sorting/pagination all happen here, as if this were a server route,
 * so the UI only ever renders what comes back plus the total count.
 */
export function getCars(query = {}) {
  return simulate(() => {
    const filtered = filterCars(cars, {
      search: query.search ?? '',
      transmission: query.transmission ?? 'All',
      types: query.types ?? [],
      availableOnly: query.availableOnly ?? false,
      seats: query.seats ?? 'All',
      priceMin: query.priceMin ?? null,
      priceMax: query.priceMax ?? null,
      favoritesOnly: query.favoritesOnly ?? false,
      favoriteIds: new Set(query.favoriteIds ?? []),
    });
    const sorted = sortCars(filtered, query.sort ?? 'none');

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    const start = (page - 1) * pageSize;
    const items = sorted.slice(start, start + pageSize);

    const result = { items, total: sorted.length, page, pageSize };
    carsListCache.set(JSON.stringify(query), result);
    return result;
  });
}

export function getCar(id) {
  return simulate(() => {
    const car = cars.find((candidate) => candidate.id === Number(id));
    if (!car) throw new NotFoundError(`No car with id "${id}"`);
    carDetailCache.set(String(id), car);
    return car;
  });
}

export function getBookings(userEmail) {
  return simulate(() => readBookings().filter((booking) => booking.userEmail === userEmail));
}

// Every booking for one car, regardless of who made it — used by the
// booking wizard to mark already-booked ranges and preview the overlap
// check client-side. createBooking still re-checks server-side, since this
// snapshot can go stale between reading it and submitting.
export function getCarBookings(carId) {
  return simulate(() => readBookings().filter((booking) => booking.carId === Number(carId)));
}

export function createBooking({ carId, startDate, endDate, driverName, userEmail }) {
  return simulate(() => {
    const bookings = readBookings();
    const conflict = findOverlappingBooking(bookings, carId, startDate, endDate);
    if (conflict) {
      throw new Error(`This car is already booked from ${conflict.startDate} to ${conflict.endDate}.`);
    }

    const booking = {
      id: `bk_${Date.now()}_${Math.round(Math.random() * 1e6)}`,
      carId,
      startDate,
      endDate,
      driver: driverName,
      userEmail,
    };
    writeBookings([...bookings, booking]);
    invalidateCarCaches(carId);
    return booking;
  });
}

export function updateBooking(id, { startDate, endDate }) {
  return simulate(() => {
    const bookings = readBookings();
    const existing = bookings.find((booking) => booking.id === id);
    if (!existing) {
      throw new Error(`No booking with id "${id}"`);
    }

    const conflict = findOverlappingBooking(bookings, existing.carId, startDate, endDate, { excludeId: id });
    if (conflict) {
      throw new Error(`This car is already booked from ${conflict.startDate} to ${conflict.endDate}.`);
    }

    const updated = { ...existing, startDate, endDate };
    writeBookings(bookings.map((booking) => (booking.id === id ? updated : booking)));
    invalidateCarCaches(existing.carId);
    return updated;
  });
}

export function cancelBooking(id) {
  return simulate(() => {
    const bookings = readBookings();
    const cancelled = bookings.find((booking) => booking.id === id);
    if (!cancelled) {
      throw new Error(`No booking with id "${id}"`);
    }
    writeBookings(bookings.filter((booking) => booking.id !== id));
    invalidateCarCaches(cancelled.carId);
    return { id };
  });
}
