<script setup lang="ts">
import type { LocationQueryRaw } from 'vue-router'
import type { Post } from '@/types'
import { formatDate, formatNumber, isNew } from '@/utils/format'

defineProps<{ post: Post; num?: number; query: LocationQueryRaw }>()
</script>

<template>
  <tr :class="{ notice: post.notice }">
    <td>
      <span v-if="post.notice" class="badge b-notice">공지</span>
      <template v-else>{{ num }}</template>
    </td>
    <td class="subj">
      <span v-if="!post.notice" class="cate-label">[{{ post.category }}]</span>
      <RouterLink :to="{ name: 'view', params: { boardId: post.boardId, id: post.id }, query }">{{ post.subject }}</RouterLink>
      <span v-if="post.comments.length" class="cmt" :title="`댓글 ${post.comments.length}개`">[{{ post.comments.length }}]</span>
      <span v-if="post.file" class="file" title="첨부파일" aria-label="첨부파일 있음">💾</span>
      <span v-if="isNew(post.createdAt)" class="badge b-new" title="새 글">N</span>
    </td>
    <td class="c-name">{{ post.author }}</td>
    <td>{{ formatDate(post.createdAt) }}</td>
    <td class="c-hit">{{ formatNumber(post.hit) }}</td>
  </tr>
</template>
