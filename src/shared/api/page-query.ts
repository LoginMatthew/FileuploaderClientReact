export function pageParams(query: { page: number; search: string; sortBy: string; descending: boolean }): URLSearchParams {
  return new URLSearchParams({
    page: String(query.page),
    pageSize: '10',
    filterNameSearch: query.search,
    sortBy: query.sortBy,
    isDescendingOrder: String(query.descending),
  })
}
