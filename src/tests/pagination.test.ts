import { describe, expect, it } from 'vitest';
import { getPaginationItems } from '../pagination';

describe('getPaginationItems', () => {
  it('returns all pages when total fits', () => {
    expect(getPaginationItems(1, 3, 5)).toEqual([1, 2, 3]);
  });

  it('adds ellipsis when pages are many', () => {
    expect(getPaginationItems(6, 10, 5)).toEqual([1, '…', 5, 6, 7, '…', 10]);
  });
});
