<script setup lang="ts">
import type { BoardConfig } from '@/types'

defineProps<{ board: BoardConfig; suffix?: string }>()
</script>

<template>
  <div class="bo-title">
    <h2>{{ board.name }}<template v-if="suffix"> {{ suffix }}</template></h2>
    <span>홈 › 커뮤니티 › {{ board.name }}</span>
  </div>
</template>
