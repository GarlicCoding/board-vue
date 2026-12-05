<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { DEFAULT_BOARD_ID, getBoard } from '@/config/boards'

const route = useRoute()
const boardId = computed(() => {
  const id = route.params.boardId
  return typeof id === 'string' && getBoard(id) ? id : DEFAULT_BOARD_ID
})

watchEffect(() => {
  const name = getBoard(boardId.value)?.name
  document.title = name ? `${name} — MyCommunity` : 'MyCommunity'
})
</script>

<template>
  <AppHeader :board-id="boardId" />
  <div id="container" class="wrap">
    <AppSidebar :board-id="boardId" />
    <main class="content">
      <!-- 경로(path)가 바뀌면 화면을 새로 만들고, 쿼리(page/cate/stx)만 바뀌면 재사용합니다. -->
      <RouterView :key="route.path" />
    </main>
  </div>
  <AppFooter />
</template>
