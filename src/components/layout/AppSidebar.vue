<script setup lang="ts">
import { reactive } from 'vue'
import { BOARDS, getBoard } from '@/config/boards'
import { useBoardStore } from '@/stores/board'

defineProps<{ boardId: string }>()
const store = useBoardStore()
const login = reactive({ id: '', pw: '' })

function onLogin() {
  alert('예시 화면입니다. 로그인 기능은 제공하지 않습니다.')
  login.pw = ''
}
</script>

<template>
  <aside>
    <section class="aside-box login">
      <h3>로그인</h3>
      <form class="in" @submit.prevent="onLogin">
        <input v-model="login.id" placeholder="아이디" aria-label="아이디" autocomplete="off" />
        <input v-model="login.pw" type="password" placeholder="비밀번호" aria-label="비밀번호" autocomplete="off" />
        <button type="submit">로그인</button>
        <p>회원가입 · 정보찾기</p>
      </form>
    </section>
    <section class="aside-box">
      <h3>게시판</h3>
      <ul class="in">
        <li v-for="b in BOARDS" :key="b.id">
          <RouterLink :to="{ name: 'list', params: { boardId: b.id } }" :class="{ on: b.id === boardId }">
            {{ b.name }}
          </RouterLink>
          <span class="count">{{ store.postsOf(b.id).length }}</span>
        </li>
      </ul>
    </section>
    <section class="aside-box">
      <h3>최근 글</h3>
      <ul class="in">
        <li v-for="p in store.recentPosts" :key="p.id">
          ·
          <RouterLink :to="{ name: 'view', params: { boardId: p.boardId, id: p.id } }" :title="p.subject">
            <span class="board-tag">[{{ getBoard(p.boardId)?.name }}]</span> {{ p.subject }}
          </RouterLink>
        </li>
        <li v-if="store.recentPosts.length === 0" class="empty">글이 없습니다.</li>
      </ul>
    </section>
  </aside>
</template>

<style scoped>
.aside-box { background: #fff; border: 1px solid var(--line); margin-bottom: 14px; }
.aside-box h3 { font-size: 13px; padding: 9px 12px; border-bottom: 1px solid var(--line); background: var(--head); }
.aside-box .in { padding: 12px; }
.login input { width: 100%; border: 1px solid var(--line); padding: 6px 8px; margin-bottom: 6px; }
.login button { width: 100%; border: 0; background: #555; color: #fff; padding: 7px; }
.login p { font-size: 12px; color: var(--muted); margin-top: 8px; text-align: center; }
.aside-box ul { list-style: none; }
.aside-box li { padding: 4px 0; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.aside-box li a.on { color: var(--point); font-weight: 700; }
.count { float: right; font-size: 11px; color: var(--muted); }
.board-tag { color: var(--muted); font-size: 12px; }
.empty { color: var(--muted); }
</style>
