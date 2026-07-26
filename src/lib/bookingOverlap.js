// Dates come in as 'YYYY-MM-DD' strings, which sort/compare correctly as plain strings —
// no Date parsing (and its timezone footguns) needed for this comparison.

export function rangesOverlap(startA, endA, startB, endB) {
  return startA <= endB && startB <= endA;
}

export function findOverlappingBooking(bookings, carId, startDate, endDate, { excludeId } = {}) {
  return (
    bookings.find(
      (booking) =>
        booking.carId === carId &&
        booking.id !== excludeId &&
        rangesOverlap(startDate, endDate, booking.startDate, booking.endDate),
    ) ?? null
  );
}
