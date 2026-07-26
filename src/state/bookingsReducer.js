export const initialBookingsState = { status: 'idle', bookings: [], error: null };

export function bookingsReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, status: 'loading', error: null };
    case 'LOAD_SUCCESS':
      return { status: 'success', bookings: action.bookings, error: null };
    case 'LOAD_ERROR':
      return { ...state, status: 'error', error: action.error };
    // Added before the server has confirmed it — createBooking's caller is
    // responsible for undoing this (REMOVE_BOOKING) if the request fails.
    case 'ADD_OPTIMISTIC':
      return { ...state, bookings: [...state.bookings, action.booking] };
    // Swaps whatever booking has this id for a new object. Used two ways:
    // (1) createBooking's optimistic placeholder -> the server-assigned
    // booking once it resolves, and (2) updateBooking's optimistic new
    // dates -> the server's confirmed version (or back to the original on
    // rollback) — same "find by id, replace" operation either way.
    case 'REPLACE_BOOKING':
      return { ...state, bookings: state.bookings.map((booking) => (booking.id === action.tempId ? action.booking : booking)) };
    case 'REMOVE_BOOKING':
      return { ...state, bookings: state.bookings.filter((booking) => booking.id !== action.id) };
    // Rollback for a cancel that failed server-side — puts the booking back.
    case 'RESTORE_BOOKING':
      return { ...state, bookings: [...state.bookings, action.booking] };
    default:
      return state;
  }
}
