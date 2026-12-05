import type { BoardConfig } from '@/types'

export const ALL_CATEGORY = '전체'

export const BOARDS: BoardConfig[] = [
  {
    id: 'notice',
    name: '공지사항',
    description: '운영진이 전하는 소식과 안내',
    categories: ['안내', '점검', '이벤트'],
    perPage: 10,
    useFile: false,
  },
  {
    id: 'free',
    name: '자유게시판',
    description: '자유롭게 이야기를 나누는 공간',
    categories: ['잡담', '정보', '유머', '질문'],
    perPage: 15,
    useFile: true,
  },
  {
    id: 'archive',
    name: '자료실',
    description: '함께 나누는 자료실',
    categories: ['문서', '이미지', '프로그램', '기타'],
    perPage: 10,
    useFile: true,
  },
  {
    id: 'qna',
    name: '질문답변',
    description: '궁금한 점을 묻고 답하는 공간',
    categories: ['일반', '사용법', '오류', '건의'],
    perPage: 10,
    useFile: true,
  },
]

export const DEFAULT_BOARD_ID = 'archive'

export function getBoard(id: string): BoardConfig | undefined {
  return BOARDS.find((b) => b.id === id)
}
