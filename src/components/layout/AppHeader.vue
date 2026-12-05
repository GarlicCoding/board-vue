<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { BOARDS } from '@/config/boards'

const props = defineProps<{ boardId: string }>()
const router = useRouter()
const keyword = ref('')

function onSearch() {
  const stx = keyword.value.trim()
  router.push({
    name: 'list',
    params: { boardId: props.boardId },
    query: stx ? { sfl: 'subject', stx } : {},
  })
  keyword.value = ''
}

function demo() {
  alert('예시 화면입니다.')
}
</script>

<template>
  <header id="hd">
    <div class="wrap">
      <div class="tnb">
        <a href="#" @click.prevent="demo">로그인</a>
        <a href="#" @click.prevent="demo">회원가입</a>
        <RouterLink :to="{ name: 'list', params: { boardId: 'free' } }">새글</RouterLink>
        <span>접속자 12</span>
      </div>
      <div class="hd-in">
        <RouterLink to="/" class="logo">MyCommunity<small>함께 나누는 커뮤니티</small></RouterLink>
        <form class="hd-search" role="search" @submit.prevent="onSearch">
          <input v-model="keyword" placeholder="현재 게시판 제목 검색" aria-label="현재 게시판 제목 검색" />
          <button type="submit">검색</button>
        </form>
      </div>
    </div>
    <nav id="gnb" aria-label="게시판 메뉴">
      <div class="wrap">
        <ul>
          <li v-for="b in BOARDS" :key="b.id">
            <RouterLink :to="{ name: 'list', params: { boardId: b.id } }" :class="{ on: b.id === boardId }">
              {{ b.name }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>
  </header>
</template>

<style scoped>
#hd { background: #fff; border-bottom: 1px solid var(--line); }
.tnb { font-size: 12px; color: var(--muted); text-align: right; padding: 6px 0; border-bottom: 1px solid var(--line2); }
.tnb > * { margin-left: 12px; }
.hd-in { display: flex; align-items: center; height: 76px; gap: 30px; }
.logo { font-size: 24px; font-weight: 700; color: var(--point); letter-spacing: -0.03em; }
.logo:hover { text-decoration: none; }
.logo small { font-size: 12px; color: var(--muted); font-weight: 400; margin-left: 6px; }
.hd-search { margin-left: auto; display: flex; border: 2px solid var(--point); }
.hd-search input { border: 0; padding: 6px 10px; width: 220px; outline: none; }
.hd-search button { border: 0; background: var(--point); color: #fff; padding: 0 14px; }
#gnb { background: var(--point); }
#gnb ul { display: flex; list-style: none; overflow-x: auto; }
#gnb a { display: block; color: #fff; padding: 11px 22px; font-weight: 500; white-space: nowrap; }
#gnb a.on, #gnb a:hover { background: rgba(0, 0, 0, 0.18); text-decoration: none; }

@media (max-width: 800px) {
  .hd-in { height: 60px; }
  .logo { font-size: 20px; }
  .logo small, .hd-search { display: none; }
  #gnb a { padding: 10px 12px; }
}
</style>
