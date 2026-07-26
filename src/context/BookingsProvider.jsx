import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import {
  cancelBooking as apiCancelBooking,
  createBooking as apiCreateBooking,
  getBookings,
  updateBooking as apiUpdateBooking,
} from '../api/mockApi';
import { bookingsReducer, initialBookingsState } from '../state/bookingsReducer';
import { useAuth } from './AuthProvider';
import { useToast } from './ToastProvider';

const BookingsContext = createContext(null);

export function BookingsProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [state, dispatch] = useReducer(bookingsReducer, initialBookingsState);

  const load = useCallback(() => {
    if (!user) {
      dispatch({ type: 'LOAD_SUCCESS', bookings: [] });
      return;
    }
    dispatch({ type: 'LOAD_START' });
    getBookings(user.email)
      .then((bookings) => dispatch({ type: 'LOAD_SUCCESS', bookings }))
      .catch((error) => dispatch({ type: 'LOAD_ERROR', error }));
  }, [user]);

  // Re-load whenever the signed-in user changes (including signing out,
  // which clears the list rather than leaving the previous user's bookings
  // on screen).
  useEffect(() => {
    load();
  }, [load]);

  const createBooking = useCallback(
    async ({ carId, startDate, endDate, driverName }) => {
      const tempId = `optimistic-${Date.now()}`;
      dispatch({
        type: 'ADD_OPTIMISTIC',
        booking: { id: tempId, carId, startDate, endDate, driver: driverName, userEmail: user.email },
      });

      try {
        const booking = await apiCreateBooking({ carId, startDate, endDate, driverName, userEmail: user.email });
        dispatch({ type: 'REPLACE_BOOKING', tempId, booking });
        addToast('Booking confirmed.', 'success');
        return booking;
      } catch (error) {
        dispatch({ type: 'REMOVE_BOOKING', id: tempId });
        addToast(error.message, 'error');
        throw error;
      }
    },
    [user, addToast],
  );

  const cancelBooking = useCallback(
    async (id) => {
      const removed = state.bookings.find((booking) => booking.id === id);
      dispatch({ type: 'REMOVE_BOOKING', id });

      try {
        await apiCancelBooking(id);
        addToast('Booking cancelled.', 'success');
      } catch (error) {
        if (removed) dispatch({ type: 'RESTORE_BOOKING', booking: removed });
        addToast(error.message, 'error');
        throw error;
      }
    },
    [state.bookings, addToast],
  );

  const updateBooking = useCallback(
    async (id, { startDate, endDate }) => {
      const previous = state.bookings.find((booking) => booking.id === id);
      if (!previous) throw new Error(`No booking with id "${id}"`);

      // Optimistic: show the new dates immediately, roll back to `previous`
      // if the server rejects them (e.g. someone else took that range in
      // between).
      dispatch({ type: 'REPLACE_BOOKING', tempId: id, booking: { ...previous, startDate, endDate } });

      try {
        const updated = await apiUpdateBooking(id, { startDate, endDate });
        dispatch({ type: 'REPLACE_BOOKING', tempId: id, booking: updated });
        addToast('Booking updated.', 'success');
        return updated;
      } catch (error) {
        dispatch({ type: 'REPLACE_BOOKING', tempId: id, booking: previous });
        addToast(error.message, 'error');
        throw error;
      }
    },
    [state.bookings, addToast],
  );

  return (
    <BookingsContext.Provider value={{ ...state, createBooking, cancelBooking, updateBooking, reload: load }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingsContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingsProvider');
  }
  return context;
}
