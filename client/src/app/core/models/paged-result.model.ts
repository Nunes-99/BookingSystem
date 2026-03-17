export interface PagedResult<T> { items: T[]; totalCount: number; currentPage: number; totalPages: number; hasNext: boolean; hasPrevious: boolean; }
