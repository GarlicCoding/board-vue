import { computed } from 'vue'
import { useRoute, type LocationQuery, type LocationQueryRaw } from 'vue-router'
import type { ListQuery, SearchField } from '@/types'
import { ALL_CATEGORY } from '@/config/boards'

const FIELDS: SearchField[] = ['subject', 'content', 'both', 'author']

const first = (v: LocationQuery[string]): string => (Array.isArray(v) ? (v[0] ?? '') : (v ?? ''))

/** URL 쿼리(?page=2&cate=문서&sfl=subject&stx=양식) → 목록 조회 조건 */
export function parseListQuery(query: LocationQuery, categories: string[]): ListQuery {
  const page = Number.parseInt(first(query.page), 10)
  const cate = first(query.cate)
  const sfl = first(query.sfl) as SearchField
  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    category: categories.includes(cate) ? cate : ALL_CATEGORY,
    field: FIELDS.includes(sfl) ? sfl : 'subject',
    keyword: first(query.stx).trim(),
  }
}

/** 목록 조회 조건 → URL 쿼리 (기본값은 생략해 주소를 짧게 유지) */
export function toRouteQuery(q: ListQuery): LocationQueryRaw {
  const out: LocationQueryRaw = {}
  if (q.page > 1) out.page = String(q.page)
  if (q.category !== ALL_CATEGORY) out.cate = q.category
  if (q.keyword) {
    out.sfl = q.field
    out.stx = q.keyword
  }
  return out
}

export function useListQuery(categories: () => string[]) {
  const route = useRoute()
  const listQuery = computed(() => parseListQuery(route.query, categories()))
  /** 보기/쓰기 화면에서 '목록'으로 돌아갈 때 쓰는 쿼리 */
  const backQuery = computed(() => toRouteQuery(listQuery.value))
  return { listQuery, backQuery }
}
