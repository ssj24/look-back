# LOOK BACK · 2026 연말 정산 영수증

> 2026년 연말 회고와 2027년 새해 주문서를 **한 장의 영수증**에 기록하고, 이미지와 링크로 공유할 수 있는 웹 앱입니다.

**라이브 데모:** https://look-back-psi.vercel.app

---

## 주요 기능

- **연말 정산 영수증 & 코지한 눈 오는 밤 배경**
  - 반투명 감열지 영수증 UI, 대칭 절취선(`clip-path`), 바코드, 빈티지 정산 도장(`SETTLED · 2026`)
  - 시스템 설정 자동 감지 및 라이트/다크 영수증 모드 전환 지원
- **자유로운 섹션 레이아웃 편집**
  - 기본 회고·계획 질문 7종 + 추가 프리셋 18종(영역별 밸런스 레이더 차트, 월별 목표, KPT, More & Less 등) + **자유 섹션 직접 만들기**
  - 드래그 앤 드롭 및 버튼 순서 변경, 1칸/2칸 폭 전환, 제목 직접 수정, 연속 실행 취소(Undo), **섹션별 공유 제외(눈 아이콘)**
- **고해상도 이미지 저장 & 다양한 공유**
  - `긴 영수증`, `스토리 9:16` (요약 카드 섹션 선택), `피드 4:5` (요약 카드 섹션 선택) 비율 지원
  - 2x PNG 이미지 저장, 모바일 네이티브 공유(Web Share API), 클립보드 이미지/텍스트 복사
  - 서버 없이 URL 해시 압축(`lz-string`)으로 읽기 전용 공유 링크 생성
- **프라이버시 & 데이터 보호**
  - 로그인·서버 저장 없이 브라우저 `localStorage`에만 자동 저장
  - 다중 탭 실시간 동기화, JSON 백업/복원, 깨진 데이터 복구 화면(`ErrorBoundary`)

---

## 기술 스택

- **Frontend:** Vite, React 19, TypeScript, Tailwind CSS v4
- **State:** Zustand (`persist` + `version`/`migrate`)
- **Interaction:** `@dnd-kit/core`, `@dnd-kit/sortable`
- **Export & Share:** `modern-screenshot` (lazy-loaded), `lz-string`, Web Share API
- **Icons:** `lucide-react`
- **Deploy:** Vercel

---

## 로컬 실행

```bash
npm install
npm run dev
```

프로덕션 빌드:

```bash
npm run build
npm run preview
```

---

## 프로젝트 구조

```text
├── docs/                # 기획 스펙, 질문 리스트, 개발 로드맵
├── public/              # 파비콘, OG 이미지, 배경 사진
└── src/
    ├── components/      # 영수증 UI, 에디터/미리보기, 모달, 에러 바운더리
    ├── data/            # 회고·계획 질문 프리셋 및 샘플 데이터
    ├── store/           # Zustand 영수증 상태 및 실행 취소 스택
    ├── types/           # TypeScript 데이터 모델
    └── utils/           # 이미지 캡처, 링크 공유/검증, 다크모드 유틸
```
