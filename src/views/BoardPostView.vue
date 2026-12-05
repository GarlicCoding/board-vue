<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardTitle from '@/components/board/BoardTitle.vue'
import { getBoard } from '@/config/boards'
import { useListQuery } from '@/composables/useListQuery'
import { useBoardStore } from '@/stores/board'
import { formatDate, formatFileSize, formatNumber } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const store = useBoardStore()

const boardId = String(route.params.boardId)
const postId = Number(route.params.id)
const board = getBoard(boardId)!
const { backQuery } = useListQuery(() => board.categories)

const post = computed(() => store.getPost(boardId, postId))
const neighbors = computed(() => store.neighbors(boardId, postId))

// 화면에 들어올 때 한 번만 조회수 증가 (경로가 바뀌면 컴포넌트가 새로 만들어집니다)
store.increaseHit(boardId, postId)

function downloadDemo() {
  alert('예시 화면입니다. 실제 파일 다운로드는 서버 연동이 필요합니다.')
}

function removePost() {
  if (!confirm('이 글을 삭제할까요?')) return
  store.deletePost(boardId, postId)
  router.replace({ name: 'list', params: { boardId }, query: backQuery.value })
}

/* ---------- 댓글 ---------- */
const cmt = reactive({ name: '', message: '' })
const cmtError = ref('')

function addComment() {
  const name = cmt.name.trim()
  const message = cmt.message.trim()
  if (!name) return (cmtError.value = '이름을 입력하세요.')
  if (name.length > 20) return (cmtError.value = '이름은 20자 이내로 입력하세요.')
  if (!message) return (cmtError.value = '댓글 내용을 입력하세요.')
  if (message.length > 500) return (cmtError.value = '댓글은 500자 이내로 입력하세요.')
  cmtError.value = ''
  store.addComment(boardId, postId, name, message)
  cmt.message = ''
}

function removeComment(commentId: number) {
  if (!confirm('댓글을 삭제할까요?')) return
  store.deleteComment(boardId, postId, commentId)
}
</script>

<template>
  <BoardTitle :board="board" />

  <div v-if="!post" class="message-box">
    <p>글이 존재하지 않거나 삭제되었습니다.</p>
    <RouterLink class="btn" :to="{ name: 'list', params: { boardId }, query: backQuery }">목록으로</RouterLink>
  </div>

  <template v-else>
    <article>
      <header class="view-head">
        <h3>
          <span v-if="post.notice" class="badge b-notice">공지</span>
          <span v-else class="cate-label">[{{ post.category }}]</span>
          {{ post.subject }}
        </h3>
        <div class="view-info">
          <span>글쓴이 <b>{{ post.author }}</b></span>
          <span>{{ formatDate(post.createdAt, true) }}</span>
          <span v-if="post.updatedAt">수정 {{ formatDate(post.updatedAt, true) }}</span>
          <span>조회 {{ formatNumber(post.hit) }}</span>
          <span>댓글 {{ post.comments.length }}</span>
        </div>
      </header>

      <div v-if="post.file" class="view-file">
        💾 첨부파일:
        <a href="#" @click.prevent="downloadDemo">{{ post.file }}</a>
        <span v-if="post.fileSize" class="size"> ({{ formatFileSize(post.fileSize) }})</span>
      </div>

      <!-- 본문은 텍스트 보간으로 출력되어 HTML이 자동 이스케이프됩니다. -->
      <div class="view-body">{{ post.content }}</div>
    </article>

    <div class="view-btns">
      <RouterLink class="btn" :to="{ name: 'list', params: { boardId }, query: backQuery }">목록</RouterLink>
      <div class="btn-group">
        <RouterLink class="btn" :to="{ name: 'edit', params: { boardId, id: post.id }, query: backQuery }">수정</RouterLink>
        <button type="button" class="btn" @click="removePost">삭제</button>
        <RouterLink class="btn btn-p" :to="{ name: 'write', params: { boardId }, query: backQuery }">글쓰기</RouterLink>
      </div>
    </div>

    <section class="cmts" aria-label="댓글">
      <h4>댓글 {{ post.comments.length }}</h4>
      <div v-for="c in post.comments" :key="c.id" class="cmt-item">
        <b>{{ c.name }}</b>
        <span class="meta">
          {{ formatDate(c.createdAt, true) }} ·
          <button type="button" @click="removeComment(c.id)">삭제</button>
        </span>
        <div class="msg">{{ c.message }}</div>
      </div>
      <div v-if="post.comments.length === 0" class="cmt-item empty">등록된 댓글이 없습니다.</div>

      <form class="cmt-form" novalidate @submit.prevent="addComment">
        <input v-model="cmt.name" class="n" placeholder="이름" aria-label="이름" maxlength="20" />
        <input v-model="cmt.message" class="m" placeholder="댓글을 입력하세요" aria-label="댓글" maxlength="500" />
        <button type="submit" class="btn btn-p">등록</button>
      </form>
      <p v-if="cmtError" class="err-text" role="alert">{{ cmtError }}</p>
    </section>

    <table v-if="!post.notice" class="list nav-posts">
      <tbody>
        <tr>
          <td>▲ 다음글</td>
          <td class="subj">
            <RouterLink
              v-if="neighbors.next"
              :to="{ name: 'view', params: { boardId, id: neighbors.next.id }, query: backQuery }"
            >
              {{ neighbors.next.subject }}
            </RouterLink>
            <template v-else>다음글이 없습니다.</template>
          </td>
        </tr>
        <tr>
          <td>▼ 이전글</td>
          <td class="subj">
            <RouterLink
              v-if="neighbors.prev"
              :to="{ name: 'view', params: { boardId, id: neighbors.prev.id }, query: backQuery }"
            >
              {{ neighbors.prev.subject }}
            </RouterLink>
            <template v-else>이전글이 없습니다.</template>
          </td>
        </tr>
      </tbody>
    </table>
  </template>
</template>
