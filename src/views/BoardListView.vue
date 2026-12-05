<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardTitle from '@/components/board/BoardTitle.vue'
import BoardPagination from '@/components/board/BoardPagination.vue'
import PostRow from '@/components/board/PostRow.vue'
import { ALL_CATEGORY, getBoard } from '@/config/boards'
import { toRouteQuery, useListQuery } from '@/composables/useListQuery'
import { useBoardStore } from '@/stores/board'
import type { ListQuery, SearchField } from '@/types'
import { formatNumber } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const store = useBoardStore()

const boardId = computed(() => String(route.params.boardId))
// 라우터 가드에서 존재하지 않는 게시판은 걸러지므로 항상 값이 있습니다.
const board = computed(() => getBoard(boardId.value)!)
const categories = computed(() => [ALL_CATEGORY, ...board.value.categories])

const { listQuery, backQuery } = useListQuery(() => board.value.categories)
const result = computed(() => store.list(boardId.value, listQuery.value))

// 검색 폼 입력값 (URL 쿼리와 동기화)
const field = ref<SearchField>('subject')
const keyword = ref('')
watch(
  listQuery,
  (q) => {
    field.value = q.field
    keyword.value = q.keyword
  },
  { immediate: true },
)

// 잘못된 페이지 번호(?page=999)는 마지막 페이지로 정리
watch(
  () => [result.value.page, listQuery.value.page] as const,
  ([actual, requested]) => {
    if (actual !== requested) navigate({ page: actual }, true)
  },
  { immediate: true },
)

function navigate(patch: Partial<ListQuery>, replace = false) {
  const query = toRouteQuery({ ...listQuery.value, ...patch })
  const to = { name: 'list' as const, params: { boardId: boardId.value }, query }
  return replace ? router.replace(to) : router.push(to)
}

const setPage = (page: number) => navigate({ page })
const setCategory = (category: string) => navigate({ category, page: 1 })
const search = () => navigate({ field: field.value, keyword: keyword.value.trim(), page: 1 })
const clearSearch = () => navigate({ keyword: '', page: 1 })

async function resetData() {
  if (!confirm('모든 게시판을 예시 데이터로 초기화할까요?\n작성한 글과 댓글이 모두 사라집니다.')) return
  await store.resetToSample()
  router.push({ name: 'list', params: { boardId: boardId.value } })
}
</script>

<template>
  <BoardTitle :board="board" />

  <div class="bo-cate" role="group" aria-label="분류">
    <button
      v-for="c in categories"
      :key="c"
      type="button"
      :class="{ on: c === listQuery.category }"
      :aria-pressed="c === listQuery.category"
      @click="setCategory(c)"
    >
      {{ c }}
    </button>
  </div>

  <div class="bo-top">
    <span>
      Total {{ formatNumber(result.total) }}건 · {{ result.page }} / {{ result.totalPages }} 페이지
      <template v-if="listQuery.keyword">
        · "<b>{{ listQuery.keyword }}</b>" 검색 결과
        <a href="#" class="link-btn" @click.prevent="clearSearch">[해제]</a>
      </template>
    </span>
    <RouterLink class="btn btn-p" :to="{ name: 'write', params: { boardId }, query: backQuery }">글쓰기</RouterLink>
  </div>

  <table class="list">
    <colgroup>
      <col class="col-num" />
      <col />
      <col class="col-name" />
      <col class="col-date" />
      <col class="col-hit" />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">번호</th>
        <th scope="col">제목</th>
        <th scope="col" class="c-name">글쓴이</th>
        <th scope="col">날짜</th>
        <th scope="col" class="c-hit">조회</th>
      </tr>
    </thead>
    <tbody>
      <PostRow v-for="p in result.notices" :key="`n${p.id}`" :post="p" :query="backQuery" />
      <PostRow
        v-for="(p, i) in result.rows"
        :key="p.id"
        :post="p"
        :num="result.startNumber - i"
        :query="backQuery"
      />
      <tr v-if="result.rows.length === 0">
        <td colspan="5" class="empty">게시물이 없습니다.</td>
      </tr>
    </tbody>
  </table>

  <BoardPagination :page="result.page" :total-pages="result.totalPages" @change="setPage" />

  <div class="bo-bottom">
    <form class="sch" role="search" @submit.prevent="search">
      <select v-model="field" aria-label="검색 대상">
        <option value="subject">제목</option>
        <option value="content">내용</option>
        <option value="both">제목+내용</option>
        <option value="author">글쓴이</option>
      </select>
      <input v-model="keyword" placeholder="검색어" aria-label="검색어" maxlength="50" />
      <button type="submit" class="btn">검색</button>
    </form>
    <div class="btn-group">
      <button type="button" class="btn" @click="resetData">초기화</button>
      <RouterLink class="btn btn-p" :to="{ name: 'write', params: { boardId }, query: backQuery }">글쓰기</RouterLink>
    </div>
  </div>
</template>
