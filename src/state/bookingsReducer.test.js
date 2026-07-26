import { describe, expect, it } from 'vitest';
import { bookingsReducer, initialBookingsState } from './bookingsReducer';

describe('bookingsReducer', () => {
  it('loads successfully, replacing whatever was there', () => {
    const state = bookingsReducer(initialBookingsState, {
      type: 'LOAD_SUCCESS',
      bookings: [{ id: 'b1' }],
    });
    expect(state).toEqual({ status: 'success', bookings: [{ id: 'b1' }], error: null });
  });

  it('adds an optimistic booking, then replaces it with the confirmed one', () => {
    let state = { status: 'success', bookings: [], error: null };
    state = bookingsReducer(state, { type: 'ADD_OPTIMISTIC', booking: { id: 'temp-1', carId: 2 } });
    expect(state.bookings).toEqual([{ id: 'temp-1', carId: 2 }]);

    state = bookingsReducer(state, { type: 'REPLACE_BOOKING', tempId: 'temp-1', booking: { id: 'bk_real', carId: 2 } });
    expect(state.bookings).toEqual([{ id: 'bk_real', carId: 2 }]);
  });

  it('rolls back an optimistic add by removing it', () => {
    let state = { status: 'success', bookings: [{ id: 'temp-1', carId: 2 }], error: null };
    state = bookingsReducer(state, { type: 'REMOVE_BOOKING', id: 'temp-1' });
    expect(state.bookings).toEqual([]);
  });

  it('rolls back a failed cancel by restoring the removed booking', () => {
    let state = { status: 'success', bookings: [{ id: 'b1' }], error: null };
    state = bookingsReducer(state, { type: 'REMOVE_BOOKING', id: 'b1' });
    expect(state.bookings).toEqual([]);

    state = bookingsReducer(state, { type: 'RESTORE_BOOKING', booking: { id: 'b1' } });
    expect(state.bookings).toEqual([{ id: 'b1' }]);
  });
});
