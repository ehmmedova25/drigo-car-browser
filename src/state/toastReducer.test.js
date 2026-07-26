import { describe, expect, it } from 'vitest';
import { initialToastState, toastReducer } from './toastReducer';

describe('toastReducer', () => {
  it('starts empty', () => {
    expect(initialToastState).toEqual([]);
  });

  it('appends a toast on ADD_TOAST', () => {
    const state = toastReducer([], { type: 'ADD_TOAST', toast: { id: 1, message: 'Booked!', type: 'success' } });
    expect(state).toEqual([{ id: 1, message: 'Booked!', type: 'success' }]);
  });

  it('removes only the matching toast on REMOVE_TOAST', () => {
    const state = [
      { id: 1, message: 'a', type: 'info' },
      { id: 2, message: 'b', type: 'info' },
    ];
    expect(toastReducer(state, { type: 'REMOVE_TOAST', id: 1 })).toEqual([{ id: 2, message: 'b', type: 'info' }]);
  });
});
