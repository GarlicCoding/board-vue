<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ page: number; totalPages: number; blockSize?: number }>(), {
  blockSize: 10,
})
const emit = defineEmits<{ change: [page: number] }>()

// 10페이지 단위 블록: 1~10, 11~20 ...
const blockStart = computed(() => Math.floor((props.page - 1) / props.blockSize) * props.blockSize + 1)
const blockEnd = computed(() => Math.min(blockStart.value + props.blockSize - 1, props.totalPages))
const pages = computed(() => {
  const out: number[] = []
  for (let i = blockStart.value; i <= blockEnd.value; i++) out.push(i)
  return out
})

function go(n: number) {
  if (n !== props.page && n >= 1 && n <= props.totalPages) emit('change', n)
}
</script>

<template>
  <nav class="pg" aria-label="페이지 이동">
    <button type="button" :disabled="page === 1" aria-label="처음 페이지" @click="go(1)">«</button>
    <button type="button" :disabled="blockStart === 1" aria-label="이전 10페이지" @click="go(blockStart - 1)">‹</button>
    <button
      v-for="n in pages"
      :key="n"
      type="button"
      :class="{ on: n === page }"
      :aria-current="n === page ? 'page' : undefined"
      @click="go(n)"
    >
      {{ n }}
    </button>
    <button type="button" :disabled="blockEnd === totalPages" aria-label="다음 10페이지" @click="go(blockEnd + 1)">›</button>
    <button type="button" :disabled="page === totalPages" aria-label="마지막 페이지" @click="go(totalPages)">»</button>
  </nav>
</template>
