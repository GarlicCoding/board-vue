/** 게시판 설정 */
export interface BoardConfig {
  /** URL에 쓰이는 게시판 ID (예: archive) */
  id: string
  /** 화면에 표시되는 이름 */
  name: string
  /** 게시판 설명 */
  description: string
  /** 분류 목록 ('전체' 제외) */
  categories: string[]
  /** 한 페이지에 보여줄 글 수 */
  perPage: number
  /** 파일 첨부 사용 여부 */
  useFile: boolean
}

/** 댓글 */
export interface Comment {
  id: number
  name: string
  message: string
  /** ISO 8601 */
  createdAt: string
}

/** 게시글 */
export interface Post {
  id: number
  boardId: string
  category: string
  subject: string
  content: string
  author: string
  /** ISO 8601 */
  createdAt: string
  /** ISO 8601, 수정된 적이 없으면 undefined */
  updatedAt?: string
  hit: number
  /** 첨부파일 이름 (없으면 빈 문자열) */
  file: string
  /** 첨부파일 크기 (바이트) */
  fileSize: number
  notice: boolean
  comments: Comment[]
}

/** 글쓰기/수정 폼 입력값 */
export interface PostInput {
  author: string
  category: string
  subject: string
  content: string
  notice: boolean
  file: string
  fileSize: number
}

/** 검색 대상 필드 */
export type SearchField = 'subject' | 'content' | 'both' | 'author'

/** 목록 조회 조건 (URL 쿼리와 1:1 대응) */
export interface ListQuery {
  page: number
  category: string
  field: SearchField
  keyword: string
}

/** 목록 조회 결과 */
export interface ListResult {
  notices: Post[]
  rows: Post[]
  total: number
  page: number
  totalPages: number
  /** 현재 페이지 첫 글의 번호 (내림차순 번호 계산용) */
  startNumber: number
}
