import { describe, expect, it } from 'vitest';
import { createCache } from './requestCache';

describe('createCache', () => {
  it('returns undefined for a key that was never set', () => {
    expect(createCache().get('missing')).toBeUndefined();
  });

  it('stores and retrieves a value by key', () => {
    const cache = createCache();
    cache.set('a', { total: 3 });
    expect(cache.get('a')).toEqual({ total: 3 });
  });

  it('stores falsy values correctly (not confused with "missing")', () => {
    const cache = createCache();
    cache.set('empty', 0);
    expect(cache.get('empty')).toBe(0);
  });

  it('delete removes just that one entry', () => {
    const cache = createCache();
    cache.set('a', 1);
    cache.set('b', 2);
    cache.delete('a');
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);
  });

  it('clear removes everything', () => {
    const cache = createCache();
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBeUndefined();
  });
});
