import type { User, UsersResponse } from './types';

const BASE_URL = 'https://dummyjson.com';

export type UsersQuery = {
  query?: string;
  limit: number;
  skip: number;
  signal?: AbortSignal;
};

const MAX_PAGE_LIMIT = 100;
let allUsersCache: User[] | null = null;
let allUsersPromise: Promise<User[]> | null = null;

function normalizeQuery(value: string) {
  return value.trim().toLowerCase();
}

function tokenizeQuery(value: string) {
  return normalizeQuery(value).split(/\s+/).filter(Boolean);
}

export function filterUsersByQuery(users: User[], query: string) {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return users;
  }

  return users.filter((user) => {
    const first = user.firstName.toLowerCase();
    const last = user.lastName.toLowerCase();

    return tokens.every((token) => first.includes(token) || last.includes(token));
  });
}

export function buildUsersUrl({ query, limit, skip }: UsersQuery) {
  const path = query ? '/users/search' : '/users';
  const url = new URL(path, BASE_URL);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('skip', String(skip));
  if (query) {
    url.searchParams.set('q', query);
  }
  return url.toString();
}

async function fetchAllUsers(signal?: AbortSignal): Promise<User[]> {
  if (allUsersCache) {
    return allUsersCache;
  }

  if (allUsersPromise) {
    return allUsersPromise;
  }

  const task = (async () => {
    const firstBatch = await fetchUsersPage({
      limit: MAX_PAGE_LIMIT,
      skip: 0,
      signal
    });
    const total = firstBatch.total;
    const users = [...firstBatch.users];

    for (let skip = users.length; skip < total; skip += MAX_PAGE_LIMIT) {
      const batch = await fetchUsersPage({ limit: MAX_PAGE_LIMIT, skip, signal });
      users.push(...batch.users);
    }

    allUsersCache = users;
    return users;
  })();

  allUsersPromise = task;

  try {
    return await task;
  } finally {
    allUsersPromise = null;
  }
}

async function fetchUsersPage({
  limit,
  skip,
  signal
}: {
  limit: number;
  skip: number;
  signal?: AbortSignal;
}): Promise<UsersResponse> {
  const url = buildUsersUrl({ limit, skip });
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Не удалось загрузить пользователей');
  }
  return response.json() as Promise<UsersResponse>;
}

export async function fetchUsers(params: UsersQuery): Promise<UsersResponse> {
  const query = params.query?.trim() ?? '';
  const tokens = tokenizeQuery(query);

  if (tokens.length > 1) {
    const allUsers = await fetchAllUsers(params.signal);
    const filtered = filterUsersByQuery(allUsers, query);
    const total = filtered.length;
    const start = params.skip;
    const end = params.skip + params.limit;

    return {
      users: filtered.slice(start, end),
      total,
      skip: params.skip,
      limit: params.limit
    };
  }

  const url = buildUsersUrl({
    query: query || undefined,
    limit: params.limit,
    skip: params.skip
  });
  const response = await fetch(url, { signal: params.signal });
  if (!response.ok) {
    throw new Error('Не удалось загрузить пользователей');
  }
  return response.json() as Promise<UsersResponse>;
}
