import { createRouter, createWebHashHistory } from 'vue-router'
import { DEFAULT_BOARD_ID, getBoard } from '@/config/boards'

const router = createRouter({
  // 해시 모드: GitHub Pages 같은 정적 호스팅에서 새로고침해도 404가 나지 않습니다.
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: `/board/${DEFAULT_BOARD_ID}` },
    {
      path: '/board/:boardId',
      name: 'list',
      component: () => import('@/views/BoardListView.vue'),
    },
    {
      path: '/board/:boardId/write',
      name: 'write',
      component: () => import('@/views/BoardFormView.vue'),
    },
    {
      path: '/board/:boardId/:id(\\d+)',
      name: 'view',
      component: () => import('@/views/BoardPostView.vue'),
    },
    {
      path: '/board/:boardId/:id(\\d+)/edit',
      name: 'edit',
      component: () => import('@/views/BoardFormView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // 같은 화면 안에서 분류/검색만 바뀔 때는 스크롤을 유지
    if (to.path === from.path && to.query.page === from.query.page) return false
    return { top: 0 }
  },
})

// 존재하지 않는 게시판 ID는 404 화면으로
router.beforeEach((to) => {
  const boardId = to.params.boardId
  if (typeof boardId === 'string' && !getBoard(boardId)) {
    return { name: 'not-found', params: { pathMatch: to.path.slice(1).split('/') }, replace: true }
  }
  return true
})

export default router
