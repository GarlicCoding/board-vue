import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { ListQuery, ListResult, Post, PostInput } from '@/types'
import { ALL_CATEGORY, getBoard } from '@/config/boards'
import { boardRepository } from '@/services/boardRepository'

export const useBoardStore = defineStore('board', () => {
  const posts = ref<Post[]>([])
  const loaded = ref(false)

  async function init() {
    if (loaded.value) return
    posts.value = await boardRepository.loadAll()
    loaded.value = true
  }

  function persist() {
    // 반응형 프록시가 섞여 있을 수 있으므로 JSON 직렬화로 순수 객체 스냅샷을 만들어 넘깁니다.
    const snapshot: Post[] = JSON.parse(JSON.stringify(posts.value))
    void boardRepository.saveAll(snapshot)
  }

  async function resetToSample() {
    posts.value = await boardRepository.reset()
  }

  /* ---------- 조회 ---------- */

  const byNewest = (a: Post, b: Post) => b.id - a.id

  function postsOf(boardId: string): Post[] {
    return posts.value.filter((p) => p.boardId === boardId)
  }

  function getPost(boardId: string, id: number): Post | undefined {
    return posts.value.find((p) => p.boardId === boardId && p.id === id)
  }

  function matches(p: Post, q: ListQuery): boolean {
    if (!q.keyword) return true
    const kw = q.keyword.toLowerCase()
    const target =
      q.field === 'both' ? `${p.subject}\n${p.content}` : q.field === 'author' ? p.author : p[q.field]
    return target.toLowerCase().includes(kw)
  }

  function list(boardId: string, q: ListQuery): ListResult {
    const perPage = getBoard(boardId)?.perPage ?? 10
    const all = postsOf(boardId)
    const rows = all
      .filter((p) => !p.notice)
      .filter((p) => q.category === ALL_CATEGORY || p.category === q.category)
      .filter((p) => matches(p, q))
      .sort(byNewest)
    const total = rows.length
    const totalPages = Math.max(1, Math.ceil(total / perPage))
    const page = Math.min(Math.max(1, q.page), totalPages)
    const start = (page - 1) * perPage
    // 공지는 첫 페이지에서, 검색 중이 아닐 때만 상단 고정
    const notices = page === 1 && !q.keyword ? all.filter((p) => p.notice).sort(byNewest) : []
    return { notices, rows: rows.slice(start, start + perPage), total, page, totalPages, startNumber: total - start }
  }

  /** 이전글(더 오래된 글) / 다음글(더 최근 글) */
  function neighbors(boardId: string, id: number): { prev?: Post; next?: Post } {
    const sorted = postsOf(boardId).filter((p) => !p.notice).sort(byNewest)
    const idx = sorted.findIndex((p) => p.id === id)
    if (idx < 0) return {}
    return { prev: sorted[idx + 1], next: sorted[idx - 1] }
  }

  const recentPosts = computed(() =>
    posts.value
      .filter((p) => !p.notice)
      .sort(byNewest)
      .slice(0, 5),
  )

  /* ---------- 변경 ---------- */

  const nextId = (items: { id: number }[]) => items.reduce((max, x) => Math.max(max, x.id), 0) + 1

  function increaseHit(boardId: string, id: number) {
    const p = getPost(boardId, id)
    if (!p) return
    p.hit++
    persist()
  }

  function createPost(boardId: string, input: PostInput): Post {
    const post: Post = {
      id: nextId(posts.value),
      boardId,
      createdAt: new Date().toISOString(),
      hit: 0,
      comments: [],
      ...input,
    }
    posts.value.push(post)
    persist()
    return post
  }

  function updatePost(boardId: string, id: number, input: PostInput): Post | undefined {
    const p = getPost(boardId, id)
    if (!p) return undefined
    Object.assign(p, input, { updatedAt: new Date().toISOString() })
    persist()
    return p
  }

  function deletePost(boardId: string, id: number) {
    posts.value = posts.value.filter((p) => !(p.boardId === boardId && p.id === id))
    persist()
  }

  function addComment(boardId: string, postId: number, name: string, message: string) {
    const p = getPost(boardId, postId)
    if (!p) return
    p.comments.push({ id: nextId(p.comments), name, message, createdAt: new Date().toISOString() })
    persist()
  }

  function deleteComment(boardId: string, postId: number, commentId: number) {
    const p = getPost(boardId, postId)
    if (!p) return
    p.comments = p.comments.filter((c) => c.id !== commentId)
    persist()
  }

  return {
    posts,
    loaded,
    init,
    resetToSample,
    postsOf,
    getPost,
    list,
    neighbors,
    recentPosts,
    increaseHit,
    createPost,
    updatePost,
    deletePost,
    addComment,
    deleteComment,
  }
})
