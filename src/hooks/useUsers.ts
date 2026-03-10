import { useEffect, useMemo, useState } from 'react';
import { fetchUsers } from '../api';
import type { UsersResponse } from '../types';

export type UseUsersParams = {
  query: string;
  page: number;
  limit: number;
  refreshKey?: number;
};

export type UseUsersState = {
  data: UsersResponse | null;
  isLoading: boolean;
  error: string | null;
};

export function useUsers({
  query,
  page,
  limit,
  refreshKey = 0
}: UseUsersParams): UseUsersState {
  const [state, setState] = useState<UseUsersState>({
    data: null,
    isLoading: false,
    error: null
  });

  const skip = useMemo(() => (page - 1) * limit, [page, limit]);

  useEffect(() => {
    const controller = new AbortController();

    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    fetchUsers({ query: query.trim(), limit, skip, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ data, isLoading: false, error: null });
        }
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setState({
            data: null,
            isLoading: false,
            error: error.message || 'Ошибка загрузки'
          });
        }
      });

    return () => controller.abort();
  }, [query, limit, skip, refreshKey]);

  return state;
}
