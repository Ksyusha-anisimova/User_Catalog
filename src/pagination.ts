export type PageItem = number | '…';

export function getPaginationItems(
  currentPage: number,
  totalPages: number,
  maxVisible = 5
): PageItem[] {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const items: PageItem[] = [];
  const visibleSlots = Math.max(3, maxVisible);
  const half = Math.floor((visibleSlots - 3) / 2);

  const start = Math.max(2, currentPage - half);
  const end = Math.min(totalPages - 1, currentPage + half);

  items.push(1);

  if (start > 2) {
    items.push('…');
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (end < totalPages - 1) {
    items.push('…');
  }

  items.push(totalPages);

  return items;
}
