import { useEffect, useMemo, useState } from 'react';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useUsers } from './hooks/useUsers';
import { getPaginationItems } from './pagination';
import type { User } from './types';

const PAGE_SIZE = 10;

function UserCard({ user }: { user: User }) {
  const fullName = `${user.firstName} ${user.lastName}`;
  const company = user.company?.title || user.company?.name;
  const location = user.address?.city || user.address?.state;

  return (
    <article className="card">
      <img className="avatar" src={user.image} alt={fullName} loading="lazy" />
      <div className="card-body">
        <div className="card-title">
          <h3>{fullName}</h3>
          <span className="badge">#{user.id}</span>
        </div>
        <p className="muted">{user.email}</p>
        <div className="meta">
          {user.phone ? <span>{user.phone}</span> : <span className="muted">Телефон скрыт</span>}
          {company ? <span>{company}</span> : <span className="muted">Компания не указана</span>}
          {location ? <span>{location}</span> : <span className="muted">Город неизвестен</span>}
        </div>
      </div>
    </article>
  );
}

function SkeletonCard({ index }: { index: number }) {
  return (
    <article className="card skeleton" aria-hidden="true" key={index}>
      <div className="avatar" />
      <div className="card-body">
        <div className="line short" />
        <div className="line" />
        <div className="line" />
      </div>
    </article>
  );
}

export default function App() {
  const [queryInput, setQueryInput] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const debouncedQuery = useDebouncedValue(queryInput, 350);

  const { data, isLoading, error } = useUsers({
    query: debouncedQuery,
    page,
    limit: PAGE_SIZE,
    refreshKey
  });

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const users = data?.users ?? [];

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginationItems = useMemo(
    () => getPaginationItems(page, totalPages, 7),
    [page, totalPages]
  );

  const resultsLabel = error
    ? 'Ошибка загрузки'
    : isLoading
      ? 'Загрузка...'
      : total === 0
        ? 'Ничего не найдено'
        : `Показано ${users.length} из ${total}`;

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">User Catalog</p>
          <h1>Каталог пользователей</h1>
        </div>
        <div className="hero-panel">
          <label className="search">
            <span>Поиск по имени</span>
            <div className="search-row">
              <input
                type="search"
                placeholder="Например, Emily"
                value={queryInput}
                onChange={(event) => {
                  setQueryInput(event.target.value);
                  setPage(1);
                }}
              />
              {queryInput && (
                <button
                  className="ghost"
                  type="button"
                  onClick={() => {
                    setQueryInput('');
                    setPage(1);
                  }}
                >
                  Сбросить
                </button>
              )}
            </div>
          </label>
          <div className="status">
            <span>{resultsLabel}</span>
            {error ? (
              <button
                className="accent"
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
              >
                Повторить
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {error ? (
        <section className="state error">
          <h2>Не удалось загрузить пользователей</h2>
          <p className="muted">{error}</p>
        </section>
      ) : null}

      <main>
        <section className="grid" aria-busy={isLoading}>
          {isLoading
            ? Array.from({ length: PAGE_SIZE }, (_, index) => (
                <SkeletonCard key={index} index={index} />
              ))
            : users.map((user) => <UserCard key={user.id} user={user} />)}
        </section>

        {!isLoading && users.length === 0 ? (
          <section className="state">
            <h2>Результатов нет</h2>
            <p className="muted">
              Попробуйте другое имя или сбросьте поиск, чтобы увидеть полный список.
            </p>
          </section>
        ) : null}

        <nav className="pagination" aria-label="Пагинация">
          <button
            className="ghost"
            type="button"
            disabled={page === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Назад
          </button>

          <div className="pages">
            {paginationItems.map((item, index) =>
              item === '…' ? (
                <span className="ellipsis" key={`ellipsis-${index}`}>
                  {item}
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={item === page ? 'active' : ''}
                  aria-current={item === page ? 'page' : undefined}
                  onClick={() => setPage(item)}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <button
            className="ghost"
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            Вперед
          </button>
        </nav>
      </main>
    </div>
  );
}
