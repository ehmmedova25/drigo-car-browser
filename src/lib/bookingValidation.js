import { findOverlappingBooking } from './bookingOverlap';
import { daysBetween, isBeforeDay, todayISO } from './dateUtils';

// Referenced directly in the live walkthrough as "the small change" — change
// this one number and the wizard, its validation, and its error message all
// follow.
export const MIN_RENTAL_NIGHTS = 2;

export function validateDateRange({ startDate, endDate, carId, existingBookings = [] }) {
  const errors = {};
  const today = todayISO();

  if (!startDate) errors.startDate = 'Pick a start date.';
  else if (isBeforeDay(startDate, today)) errors.startDate = 'Start date cannot be in the past.';

  if (!endDate) {
    errors.endDate = 'Pick an end date.';
  } else if (startDate && !errors.startDate) {
    if (!isBeforeDay(startDate, endDate)) {
      errors.endDate = 'End date must be after the start date.';
    } else if (daysBetween(startDate, endDate) < MIN_RENTAL_NIGHTS) {
      errors.endDate = `Minimum rental length is ${MIN_RENTAL_NIGHTS} nights.`;
    }
  }

  if (startDate && endDate && !errors.startDate && !errors.endDate) {
    const conflict = findOverlappingBooking(existingBookings, carId, startDate, endDate);
    if (conflict) {
      errors.range = `These dates overlap an existing booking (${conflict.startDate} to ${conflict.endDate}).`;
    }
  }

  return errors;
}

export function validateDriver({ name, email }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required.';
  if (!email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}
