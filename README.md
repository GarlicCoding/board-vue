# MyCommunity 게시판 (Vue 3)

![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-4-F7D336)
![License](https://img.shields.io/badge/license-MIT-blue)

예전 국내 커뮤니티 사이트에서 흔히 보던 **게시판 / 자료실** 화면을 Vue 3 + TypeScript로 다시 만든 프로젝트입니다.
공지 고정, 분류, 블록 페이지네이션, 검색, 댓글, 첨부파일 표시 등 전형적인 게시판 기능을 SPA로 구현했고,
별도 서버 없이 브라우저 `localStorage`에 데이터를 저장합니다. ("MyCommunity"는 가상의 사이트입니다.)

**데모:** https://garliccoding.github.io/board-vue/ · 스크린샷: _(추가 예정)_

## 주요 기능

- **여러 게시판** — 공지사항 / 자유게시판 / 자료실 / 질문답변. 게시판마다 이름, 분류, 페이지당 글 수, 첨부 사용 여부를 설정
- **목록**
  - 공지글 상단 고정, 분류(카테고리) 필터
  - 내림차순 글 번호, 3일 이내 글 `N` 배지, 댓글 수, 첨부파일 아이콘
  - 10페이지 단위 블록 페이지네이션 (`«` `‹` 1 … 10 `›` `»`)
  - 제목 / 내용 / 제목+내용 / 글쓴이 검색
  - 페이지·분류·검색어를 URL 쿼리에 보관 → 새로고침, 뒤로 가기, 링크 공유 시에도 목록 상태 유지
- **글 보기** — 조회수 증가, 첨부파일 정보, 이전글/다음글, 댓글 등록·삭제, 글 수정·삭제
- **글쓰기 / 수정** — 필수값·길이 검증, 오류 메시지 표시 및 첫 오류 항목으로 포커스
- **예시 데이터 초기화** — 목록 하단 `초기화` 버튼
- **레이아웃** — 헤더(검색), 상단 메뉴, 사이드바(로그인 박스 예시, 게시판 목록, 최근 글), 푸터. 모바일 반응형
- **보안** — 사용자 입력은 모두 Vue 텍스트 보간(`{{ }}`)으로 출력하여 자동 이스케이프 (`v-html` 미사용)

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프레임워크 | Vue 3 (Composition API, `<script setup>`) |
| 언어 | TypeScript (vue-tsc 타입 검사) |
| 빌드 | Vite |
| 라우팅 | Vue Router (해시 모드) |
| 상태 관리 | Pinia (setup store) |
| 배포 | GitHub Actions → GitHub Pages |

## 폴더 구조

```
board-vue/
├── .github/workflows/deploy.yml   # GitHub Pages 자동 배포
├── public/favicon.svg
├── src/
│   ├── assets/main.css            # 공통 스타일
│   ├── components/
│   │   ├── board/                 # 게시판 UI (제목, 목록 행, 페이지네이션)
│   │   └── layout/                # 헤더, 사이드바, 푸터
│   ├── composables/useListQuery.ts# URL 쿼리 ↔ 목록 조회 조건 변환
│   ├── config/boards.ts           # 게시판 설정 (BoardConfig)
│   ├── data/seed.ts               # 예시 데이터
│   ├── router/index.ts            # 라우트 정의
│   ├── services/boardRepository.ts# 데이터 접근 계층 (localStorage)
│   ├── stores/board.ts            # Pinia 스토어
│   ├── types/index.ts             # Post, Comment, BoardConfig 등 타입
│   ├── utils/format.ts            # 날짜/숫자 포맷
│   ├── views/                     # 목록, 보기, 쓰기/수정, 404
│   ├── App.vue
│   └── main.ts
├── index.html
├── vite.config.ts
└── tsconfig*.json
```

### 라우트

| 경로 | 화면 |
| --- | --- |
| `/` | `/board/archive`로 이동 |
| `/board/:boardId` | 목록 (`?page=2&cate=문서&sfl=subject&stx=양식`) |
| `/board/:boardId/:id` | 글 보기 |
| `/board/:boardId/write` | 글쓰기 |
| `/board/:boardId/:id/edit` | 글 수정 |

`boardId`: `notice`, `free`, `archive`, `qna`

## 실행 방법

Node.js 20.19 이상(22 권장)이 필요합니다.

```bash
npm install         # 의존성 설치
npm run dev         # 개발 서버 실행 (http://localhost:5173)
npm run type-check  # 타입 검사
npm run build       # 프로덕션 빌드 (dist/)
npm run preview     # 빌드 결과 미리보기
```

## 배포

`main` 브랜치에 push하면 GitHub Actions가 빌드 후 GitHub Pages에 배포합니다.

1. GitHub 저장소의 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 선택
2. `main` 브랜치에 push (또는 Actions 탭에서 워크플로 수동 실행)
3. 배포가 끝나면 `https://<사용자명>.github.io/<저장소명>/` 에서 확인

Vite `base: './'`와 해시 라우팅(`createWebHashHistory`)을 사용하므로 저장소 이름과 관계없이 별도 설정 없이 동작하고,
새로고침해도 404가 발생하지 않습니다.

## 데이터 저장 방식

- 모든 글과 댓글은 브라우저 **localStorage**(`mycommunity-board-v1` 키)에 저장됩니다.
- 처음 접속하거나 저장된 데이터가 손상된 경우 예시 데이터로 시작합니다.
- 목록 하단 **초기화** 버튼으로 언제든 예시 데이터로 되돌릴 수 있습니다.
- 첨부파일은 실제로 업로드하지 않고 파일 이름과 크기만 저장합니다.

### 백엔드로 교체하기

화면과 스토어는 `src/services/boardRepository.ts`의 `BoardRepository` 인터페이스에만 의존합니다.

```ts
export interface BoardRepository {
  loadAll(): Promise<Post[]>
  saveAll(posts: Post[]): Promise<void>
  reset(): Promise<Post[]>
}
```

실제 API 서버를 사용하려면

1. 같은 인터페이스를 구현하는 `createApiRepository()`를 작성하고 (`fetch`/`axios`로 REST API 호출)
2. 파일 마지막 줄의 `export const boardRepository = createLocalStorageRepository()`를 새 구현으로 바꿉니다.
3. 글 단위 API(`GET /boards/:id/posts?page=` 등)가 필요하면 인터페이스에 `list`, `create`, `update`, `remove` 메서드를 추가하고
   `stores/board.ts`의 해당 액션에서 호출하도록 바꾸면 됩니다. 컴포넌트는 스토어만 사용하므로 수정할 필요가 없습니다.

## 라이선스

[MIT](./LICENSE)
