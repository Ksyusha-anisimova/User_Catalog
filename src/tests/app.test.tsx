import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from '../App';

vi.mock('../hooks/useDebouncedValue', () => ({
  useDebouncedValue: <T,>(value: T) => value
}));

function mockJsonResponse(data: unknown) {
  return {
    ok: true,
    json: async () => data
  } as Response;
}

describe('App', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    cleanup();
  });

  it('renders users from the API', async () => {
    fetchMock.mockResolvedValueOnce(
      mockJsonResponse({
        users: [
          {
            id: 1,
            firstName: 'Emily',
            lastName: 'Johnson',
            email: 'emily@example.com',
            image: 'https://example.com/1.png'
          }
        ],
        total: 1,
        skip: 0,
        limit: 10
      })
    );

    render(<App />);

    expect(await screen.findByText('Emily Johnson')).toBeInTheDocument();
    expect(screen.getByText('emily@example.com')).toBeInTheDocument();
  });

  it('navigates to the next page', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      const skip = Number(url.searchParams.get('skip') ?? '0');

      if (skip === 0) {
        return mockJsonResponse({
          users: [
            {
              id: 1,
              firstName: 'John',
              lastName: 'Doe',
              email: 'john@example.com',
              image: 'https://example.com/1.png'
            }
          ],
          total: 20,
          skip: 0,
          limit: 10
        });
      }

      return mockJsonResponse({
        users: [
          {
            id: 11,
            firstName: 'Jane',
            lastName: 'Roe',
            email: 'jane@example.com',
            image: 'https://example.com/11.png'
          }
        ],
        total: 20,
        skip,
        limit: 10
      });
    });

    render(<App />);

    expect(await screen.findByText('John Doe')).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Вперед' }));

    expect(await screen.findByText('Jane Roe')).toBeInTheDocument();
  });

  it('finds users by full name input', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      const limit = Number(url.searchParams.get('limit') ?? '0');

      if (limit === 10) {
        return mockJsonResponse({
          users: [
            {
              id: 2,
              firstName: 'John',
              lastName: 'Smith',
              email: 'john@example.com',
              image: 'https://example.com/2.png'
            }
          ],
          total: 1,
          skip: 0,
          limit: 10
        });
      }

      return mockJsonResponse({
        users: [
          {
            id: 1,
            firstName: 'Emily',
            lastName: 'Johnson',
            email: 'emily@example.com',
            image: 'https://example.com/1.png'
          },
          {
            id: 2,
            firstName: 'John',
            lastName: 'Smith',
            email: 'john@example.com',
            image: 'https://example.com/2.png'
          }
        ],
        total: 2,
        skip: 0,
        limit
      });
    });

    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('John Smith')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Например, Emily'), 'Emily Johnson');

    await waitFor(() => {
      expect(screen.getByText('Emily Johnson')).toBeInTheDocument();
    });
  });
});
