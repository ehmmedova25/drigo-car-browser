import { daysBetween } from './dateUtils';

// Flat fee added to every booking regardless of length or car — kept as a
// named export so it (like MIN_RENTAL_NIGHTS in bookingValidation.js) is a
// one-line change if the business rule changes.
export const SERVICE_FEE = 25;

export function calculatePrice(startDate, endDate, pricePerDay) {
  const nights = daysBetween(startDate, endDate);
  const subtotal = nights * pricePerDay;
  return { nights, pricePerDay, subtotal, serviceFee: SERVICE_FEE, total: subtotal + SERVICE_FEE };
}
