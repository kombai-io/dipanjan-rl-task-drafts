export type DeskPaging = { page?: number; limit?: number };

export function deskPage<T>(rows: T[], { page, limit }: DeskPaging) {
  const size = limit ?? 25;
  const offset = ((page ?? 1) - 1) * size;
  return {
    rows: page !== undefined || limit !== undefined ? rows.slice(offset, offset + size) : rows,
    total: rows.length,
  };
}

export function optionalDeskPage<T>(rows: T[], paging: DeskPaging) {
  return paging.page !== undefined || paging.limit !== undefined ? deskPage(rows, paging) : rows;
}
