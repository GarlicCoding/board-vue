<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardTitle from '@/components/board/BoardTitle.vue'
import { getBoard } from '@/config/boards'
import { useListQuery } from '@/composables/useListQuery'
import { useBoardStore } from '@/stores/board'
import type { PostInput } from '@/types'
import { formatFileSize } from '@/utils/format'

const LIMITS = { author: 20, subject: 100, content: 10000 } as const

const route = useRoute()
const router = useRouter()
const store = useBoardStore()

const boardId = String(route.params.boardId)
const board = getBoard(boardId)!
const isEdit = route.name === 'edit'
const postId = isEdit ? Number(route.params.id) : undefined
const original = postId !== undefined ? store.getPost(boardId, postId) : undefined
const notFound = isEdit && !original

const { backQuery } = useListQuery(() => board.categories)

const form = reactive<PostInput>({
  author: original?.author ?? '',
  category: original?.category ?? board.categories[0] ?? '',
  subject: original?.subject ?? '',
  content: original?.content ?? '',
  notice: original?.notice ?? false,
  file: original?.file ?? '',
  fileSize: original?.fileSize ?? 0,
})

type Field = 'author' | 'category' | 'subject' | 'content'
const errors = reactive<Partial<Record<Field, string>>>({})
const submitted = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function validate(): boolean {
  const e: Partial<Record<Field, string>> = {}
  const author = form.author.trim()
  const subject = form.subject.trim()
  const content = form.content.trim()
  if (!author) e.author = '이름을 입력하세요.'
  else if (author.length > LIMITS.author) e.author = `이름은 ${LIMITS.author}자 이내로 입력하세요.`
  if (!board.categories.includes(form.category)) e.category = '분류를 선택하세요.'
  if (!subject) e.subject = '제목을 입력하세요.'
  else if (subject.length < 2) e.subject = '제목은 2자 이상 입력하세요.'
  else if (subject.length > LIMITS.subject) e.subject = `제목은 ${LIMITS.subject}자 이내로 입력하세요.`
  if (!content) e.content = '내용을 입력하세요.'
  else if (content.length < 5) e.content = '내용은 5자 이상 입력하세요.'
  else if (content.length > LIMITS.content) e.content = `내용은 ${LIMITS.content.toLocaleString()}자 이내로 입력하세요.`

  for (const key of ['author', 'category', 'subject', 'content'] as Field[]) errors[key] = e[key]
  return Object.keys(e).length === 0
}

// 한 번 제출을 시도한 뒤에는 입력할 때마다 다시 검사
const onInput = () => submitted.value && validate()

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const f = input.files?.[0]
  // 데모에서는 파일 이름과 크기만 저장합니다. (실제 업로드는 서버 연동 필요)
  if (f) {
    form.file = f.name
    form.fileSize = f.size
  }
}

function removeFile() {
  form.file = ''
  form.fileSize = 0
  if (fileInput.value) fileInput.value.value = ''
}

const cancelTo = computed(() =>
  original
    ? { name: 'view', params: { boardId, id: original.id }, query: backQuery.value }
    : { name: 'list', params: { boardId }, query: backQuery.value },
)

async function onSubmit() {
  submitted.value = true
  if (!validate()) {
    await nextTick()
    document.querySelector<HTMLElement>('.form .invalid')?.focus()
    return
  }
  const input: PostInput = {
    ...form,
    author: form.author.trim(),
    subject: form.subject.trim(),
    content: form.content.replace(/\s+$/, ''),
    file: board.useFile ? form.file : '',
    fileSize: board.useFile ? form.fileSize : 0,
  }
  const saved = original && postId !== undefined ? store.updatePost(boardId, postId, input) : store.createPost(boardId, input)
  if (!saved) return
  // 새 글은 1페이지 기준으로 돌아가도록 page 쿼리를 제거
  const query = isEdit ? backQuery.value : { ...backQuery.value, page: undefined }
  router.push({ name: 'view', params: { boardId, id: saved.id }, query })
}
</script>

<template>
  <BoardTitle :board="board" :suffix="isEdit ? '글 수정' : '글쓰기'" />

  <div v-if="notFound" class="message-box">
    <p>수정할 글이 존재하지 않습니다.</p>
    <RouterLink class="btn" :to="{ name: 'list', params: { boardId }, query: backQuery }">목록으로</RouterLink>
  </div>

  <form v-else novalidate @submit.prevent="onSubmit">
    <table class="form">
      <tbody>
        <tr>
          <th scope="row"><label for="f-author">이름</label><span class="req" aria-hidden="true">*</span></th>
          <td>
            <input
              id="f-author"
              v-model="form.author"
              type="text"
              class="short"
              :class="{ invalid: errors.author }"
              :maxlength="LIMITS.author"
              :aria-invalid="!!errors.author"
              aria-describedby="e-author"
              autocomplete="nickname"
              @input="onInput"
            />
            <p v-if="errors.author" id="e-author" class="err">{{ errors.author }}</p>
          </td>
        </tr>
        <tr>
          <th scope="row"><label for="f-category">분류</label></th>
          <td>
            <select
              id="f-category"
              v-model="form.category"
              class="short"
              :class="{ invalid: errors.category }"
              @change="onInput"
            >
              <option v-for="c in board.categories" :key="c" :value="c">{{ c }}</option>
            </select>
            <label class="inline-label"><input v-model="form.notice" type="checkbox" /> 공지</label>
            <p v-if="errors.category" class="err">{{ errors.category }}</p>
          </td>
        </tr>
        <tr>
          <th scope="row"><label for="f-subject">제목</label><span class="req" aria-hidden="true">*</span></th>
          <td>
            <input
              id="f-subject"
              v-model="form.subject"
              type="text"
              :class="{ invalid: errors.subject }"
              :maxlength="LIMITS.subject"
              :aria-invalid="!!errors.subject"
              aria-describedby="e-subject"
              @input="onInput"
            />
            <p v-if="errors.subject" id="e-subject" class="err">{{ errors.subject }}</p>
          </td>
        </tr>
        <tr>
          <th scope="row"><label for="f-content">내용</label><span class="req" aria-hidden="true">*</span></th>
          <td>
            <textarea
              id="f-content"
              v-model="form.content"
              :class="{ invalid: errors.content }"
              :maxlength="LIMITS.content"
              :aria-invalid="!!errors.content"
              aria-describedby="e-content"
              @input="onInput"
            ></textarea>
            <p v-if="errors.content" id="e-content" class="err">{{ errors.content }}</p>
            <p class="hint">{{ form.content.length.toLocaleString() }} / {{ LIMITS.content.toLocaleString() }}자</p>
          </td>
        </tr>
        <tr v-if="board.useFile">
          <th scope="row"><label for="f-file">파일첨부</label></th>
          <td>
            <input id="f-file" ref="fileInput" type="file" @change="onFileChange" />
            <p v-if="form.file" class="hint">
              {{ isEdit && form.file === original?.file ? '현재 파일' : '선택한 파일' }}: {{ form.file }}
              <template v-if="form.fileSize">({{ formatFileSize(form.fileSize) }})</template>
              <button type="button" class="btn" style="padding: 0 8px; margin-left: 6px" @click="removeFile">삭제</button>
            </p>
            <p class="hint">데모 버전에서는 파일 이름과 크기만 저장됩니다.</p>
          </td>
        </tr>
      </tbody>
    </table>
    <div class="form-btns">
      <RouterLink class="btn" :to="cancelTo">취소</RouterLink>
      <button type="submit" class="btn btn-p">{{ isEdit ? '수정완료' : '작성완료' }}</button>
    </div>
  </form>
</template>
