/**
 * 데이터 접근 계층 (Repository)
 *
 * 화면과 스토어는 이 인터페이스만 알고 있습니다.
 * 지금은 브라우저 localStorage에 저장하지만, 실제 서버를 붙일 때는
 * 같은 인터페이스를 구현하는 `createApiRepository()` 같은 함수를 만들어
 * 아래 `boardRepository` 한 줄만 바꾸면 됩니다.
 */
import type { Post } from '@/types'
import { createSeedPosts } from '@/data/seed'

export interface BoardRepository {
  /** 전체 글 불러오기 */
  loadAll(): Promise<Post[]>
  /** 전체 글 저장하기 */
  saveAll(posts: Post[]): Promise<void>
  /** 예시 데이터로 되돌리기 */
  reset(): Promise<Post[]>
}

const STORAGE_KEY = 'mycommunity-board-v1'

function isPostArray(value: unknown): value is Post[] {
  return (
    Array.isArray(value) &&
    value.every(
      (p) =>
        typeof p === 'object' &&
        p !== null &&
        typeof (p as Post).id === 'number' &&
        typeof (p as Post).boardId === 'string' &&
        Array.isArray((p as Post).comments),
    )
  )
}

export function createLocalStorageRepository(key = STORAGE_KEY): BoardRepository {
  const write = (posts: Post[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(posts))
    } catch {
      // 저장 공간 부족, 시크릿 모드 등 — 메모리 상태로만 동작합니다.
    }
  }

  return {
    async loadAll() {
      try {
        const raw = localStorage.getItem(key)
        if (raw) {
          const parsed: unknown = JSON.parse(raw)
          if (isPostArray(parsed)) return parsed
        }
      } catch {
        // 손상된 데이터는 무시하고 예시 데이터로 시작합니다.
      }
      const seeded = createSeedPosts()
      write(seeded)
      return seeded
    },
    async saveAll(posts) {
      write(posts)
    },
    async reset() {
      const seeded = createSeedPosts()
      write(seeded)
      return seeded
    },
  }
}

export const boardRepository: BoardRepository = createLocalStorageRepository()
