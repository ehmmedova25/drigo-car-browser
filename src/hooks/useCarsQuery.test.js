import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useCarsQuery } from './useCarsQuery';
import * as mockApi from '../api/mockApi';

// Simulates the exact race the guard exists for: an earlier request (for
// query A) resolves *after* a later request (for query B) because random
// network delay doesn't respect call order.
describe('useCarsQuery stale-result guard', () => {
  it('keeps the result of the newer request even if the older one resolves later', async () => {
    let resolveFirst;
    let resolveSecond;
    const firstPromise = new Promise((resolve) => {
      resolveFirst = resolve;
    });
    const secondPromise = new Promise((resolve) => {
      resolveSecond = resolve;
    });

    vi.spyOn(mockApi, 'getCars')
      .mockReturnValueOnce(firstPromise)
      .mockReturnValueOnce(secondPromise);

    const { result, rerender } = renderHook(({ query }) => useCarsQuery(query), {
      initialProps: { query: { search: 'a' } },
    });

    rerender({ query: { search: 'ab' } });

    // The newer request ("ab") resolves first...
    await act(async () => resolveSecond({ items: ['ab-result'], total: 1, page: 1, pageSize: 6 }));
    // ...then the stale, older request ("a") resolves after it.
    await act(async () => resolveFirst({ items: ['a-result'], total: 1, page: 1, pageSize: 6 }));

    await waitFor(() => expect(result.current.data).not.toBeNull());
    expect(result.current.data.items).toEqual(['ab-result']);
  });
});
