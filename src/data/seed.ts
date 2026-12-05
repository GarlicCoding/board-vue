import type { Comment, Post } from '@/types'

/** 시드 데이터를 매번 같은 값으로 만들기 위한 간단한 의사 난수 생성기 */
function createRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const DAY = 1000 * 60 * 60 * 24

interface SeedRow {
  category: string
  subject: string
  author?: string
  content?: string
  file?: string
  notice?: boolean
  comments?: [string, string][]
}

const ARCHIVE: SeedRow[] = [
  { category: '문서', subject: '2026년 업무 보고서 양식 (한글/워드)' },
  { category: '이미지', subject: '무료 아이콘 모음 PNG 300종' },
  { category: '문서', subject: '엑셀 가계부 템플릿 공유합니다' },
  { category: '프로그램', subject: '사진 일괄 리사이즈 프로그램' },
  { category: '문서', subject: '회의록 작성 양식' },
  { category: '이미지', subject: '고해상도 배경화면 모음' },
  { category: '프로그램', subject: 'PDF 합치기 간단한 툴' },
  { category: '문서', subject: '발표용 PPT 템플릿 5종' },
  { category: '기타', subject: '폰트 라이선스 정리 문서' },
  { category: '기타', subject: '윈도우 단축키 정리표' },
  { category: '문서', subject: '이력서 양식 모음' },
  { category: '이미지', subject: '블로그 썸네일 PSD 파일' },
  { category: '문서', subject: '캘린더 2027 인쇄용' },
  { category: '프로그램', subject: '파이썬 자동화 예제 코드' },
  { category: '기타', subject: '손글씨 폰트 추천 목록' },
  { category: '이미지', subject: '명함 디자인 템플릿' },
  { category: '문서', subject: '업무 체크리스트 양식' },
  { category: '기타', subject: '스톡 이미지 사이트 정리' },
  { category: '프로그램', subject: '압축 프로그램 비교' },
  { category: '문서', subject: '견적서 엑셀 양식' },
  { category: '기타', subject: '회원님들 자료 요청 받습니다' },
  { category: '이미지', subject: '지도 SVG 파일' },
  { category: '문서', subject: '일정관리 노션 템플릿' },
]

const FREE: SeedRow[] = [
  { category: '잡담', subject: '오늘 첫눈 왔네요', content: '출근길에 첫눈이 내렸어요.\n다들 미끄러운 길 조심하세요!' },
  { category: '정보', subject: '연말정산 미리 준비할 것들 정리', content: '1. 간소화 자료 확인\n2. 기부금 영수증 챙기기\n3. 의료비 누락 확인' },
  { category: '유머', subject: '고양이가 키보드 위에서 잠들었어요', content: '덕분에 문서에 ㅁㅁㅁㅁㅁㅁㅁ가 3페이지...' },
  { category: '질문', subject: '모니터 암 추천 부탁드립니다', content: '27인치 두 대 쓰려고 하는데 괜찮은 제품 있을까요?' },
  { category: '잡담', subject: '주말에 다녀온 카페 후기', content: '조용하고 콘센트도 많아서 작업하기 좋았어요.' },
  { category: '정보', subject: '무료로 들을 수 있는 온라인 강의 모음', content: '공개 강의 사이트 몇 곳 정리해 봤습니다.\n댓글로 추가해 주세요.' },
  { category: '잡담', subject: '다들 올해 목표 얼마나 이루셨나요', content: '저는 독서 20권 목표였는데 14권 읽었네요.' },
  { category: '유머', subject: '회의가 길어지는 이유.jpg', content: '(이미지는 상상에 맡깁니다)' },
]

const QNA: SeedRow[] = [
  { category: '사용법', subject: '글 수정은 어떻게 하나요?', content: '작성한 글을 고치고 싶은데 버튼이 어디 있는지 모르겠어요.', comments: [['운영자', '글 보기 화면 하단의 [수정] 버튼을 누르시면 됩니다.']] },
  { category: '오류', subject: '첨부파일 다운로드가 안 됩니다', content: '파일 이름을 눌러도 다운로드가 되지 않아요.', comments: [['운영자', '현재는 데모 버전이라 실제 파일 저장은 지원하지 않습니다.']] },
  { category: '일반', subject: '닉네임 변경 가능한가요?', content: '가입할 때 정한 닉네임을 바꾸고 싶습니다.' },
  { category: '건의', subject: '다크 모드 지원해 주세요', content: '밤에 보기 눈이 부셔서요. 검토 부탁드립니다!' },
  { category: '사용법', subject: '검색할 때 글쓴이로도 찾을 수 있나요?', content: '특정 회원 글만 모아 보고 싶어요.', comments: [['운영자', '목록 하단 검색에서 [글쓴이]를 선택하시면 됩니다.']] },
]

const NOTICE: SeedRow[] = [
  { category: '안내', subject: 'MyCommunity 오픈 안내', author: '운영자', content: '안녕하세요, MyCommunity가 문을 열었습니다.\n\n자유롭게 이야기와 자료를 나눠 주세요.' },
  { category: '점검', subject: '12월 정기 점검 안내 (새벽 2시~4시)', author: '운영자', content: '서비스 안정화를 위한 정기 점검이 예정되어 있습니다.\n점검 시간 동안에는 글쓰기가 제한됩니다.' },
  { category: '이벤트', subject: '자료 공유 이벤트 당첨자 발표', author: '운영자', content: '참여해 주신 모든 분들께 감사드립니다.\n당첨자분들께는 개별 연락 드렸습니다.' },
  { category: '안내', subject: '커뮤니티 이용 규칙 (필독)', author: '운영자', notice: true, content: '1. 서로 존중하는 언어를 사용해 주세요.\n2. 광고/도배 글은 삭제됩니다.\n3. 개인정보를 게시하지 마세요.' },
]

const ARCHIVE_NOTICE: SeedRow = {
  category: '기타',
  subject: '자료실 이용 규칙 안내 (필독)',
  author: '운영자',
  notice: true,
  content:
    '1. 저작권이 있는 자료는 올리지 마세요.\n2. 자료에는 간단한 설명을 함께 적어 주세요.\n3. 바이러스 검사를 마친 파일만 올려 주세요.\n\n규칙을 지키지 않은 글은 예고 없이 삭제될 수 있습니다.',
}

const NAMES = ['홍길동', '자료왕', '김철수', '이영희', '박민준', '데이터맨', '최지우', '정하나']

function archiveFile(row: SeedRow): string {
  if (row.category === '기타') return ''
  const ext = row.category === '이미지' ? '.zip' : row.category === '프로그램' ? '.exe' : '.xlsx'
  return row.subject.replace(/[^\w가-힣]+/g, '_').slice(0, 20) + ext
}

/** 예시 데이터 생성. 날짜는 생성 시점 기준으로 계산해 NEW 표시가 항상 보이도록 합니다. */
export function createSeedPosts(now = Date.now()): Post[] {
  const random = createRandom(20261204)
  const posts: Post[] = []
  let id = 0
  let commentId = 0

  const build = (boardId: string, rows: SeedRow[], useFile: boolean, gap: number) => {
    // 오래된 글부터 등록해 id가 작성 순서와 같도록 합니다.
    const list = [...rows].reverse()
    list.forEach((row, i) => {
      const age = row.notice ? rows.length * gap + 20 : Math.floor((list.length - 1 - i) * gap)
      const createdAt = new Date(now - age * DAY - Math.floor(random() * DAY * 0.5)).toISOString()
      const file = useFile ? (row.file ?? archiveFile(row)) : ''
      const comments: Comment[] = (row.comments ?? (i % 3 === 0 ? [['방문자', '감사합니다! 잘 볼게요.']] : [])).map(
        ([name, message]) => ({ id: ++commentId, name, message, createdAt }),
      )
      posts.push({
        id: ++id,
        boardId,
        category: row.category,
        subject: row.subject,
        content:
          row.content ??
          `${row.subject} 입니다.\n\n필요하신 분들 자유롭게 받아 가세요.\n출처를 밝혀 주시면 감사하겠습니다.\n\n문의는 댓글로 남겨 주세요.`,
        author: row.author ?? NAMES[(list.length - 1 - i) % NAMES.length]!,
        createdAt,
        hit: row.notice ? 2841 : Math.floor(30 + random() * 900),
        file,
        fileSize: file ? Math.floor((0.2 + random() * 5) * 1024 * 1024) : 0,
        notice: row.notice ?? false,
        comments,
      })
    })
  }

  build('notice', NOTICE, false, 9)
  build('free', FREE, false, 1.2)
  build('archive', [ARCHIVE_NOTICE, ...ARCHIVE], true, 1.6)
  build('qna', QNA, false, 2)
  return posts
}
