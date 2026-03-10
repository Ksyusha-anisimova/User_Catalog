import { describe, expect, it } from 'vitest';
import { buildUsersUrl, filterUsersByQuery } from '../api';

describe('buildUsersUrl', () => {
  it('builds list url without search query', () => {
    const url = new URL(buildUsersUrl({ limit: 10, skip: 0 }));

    expect(url.pathname).toBe('/users');
    expect(url.searchParams.get('limit')).toBe('10');
    expect(url.searchParams.get('skip')).toBe('0');
    expect(url.searchParams.get('q')).toBeNull();
  });

  it('builds search url with query', () => {
    const url = new URL(
      buildUsersUrl({ limit: 10, skip: 20, query: 'Emily' })
    );

    expect(url.pathname).toBe('/users/search');
    expect(url.searchParams.get('q')).toBe('Emily');
    expect(url.searchParams.get('skip')).toBe('20');
  });

  it('filters users by full name tokens', () => {
    const users = [
      { id: 1, firstName: 'Emily', lastName: 'Johnson', email: '', image: '' },
      { id: 2, firstName: 'John', lastName: 'Smith', email: '', image: '' }
    ];

    const result = filterUsersByQuery(users, 'Emily Johnson');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });
});
