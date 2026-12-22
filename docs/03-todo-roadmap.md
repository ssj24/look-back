# 개발 및 출시 할 일 순서 (Roadmap & To-Do)

의존성이 꼬이지 않도록 **기획 확정 → 뼈대 → 작성 기능 → 레이아웃 편집 → 이미지 저장/공유 → 폴리싱/배포** 순서로 정리했습니다.

---

## Phase 0. 기획 확정 및 디자인 준비
- [ ] `docs/02-questions-and-items.md`의 **기획 의사결정** 확정
  - [x] 프레임워크 & 공유 방향 확정: `Vite + React + TypeScript` (가벼운 클라이언트 앱 + 이미지 공유/Web Share API + `lz-string` URL 링크 공유)
  - [x] 보드 구조 확정: **2026 회고 + 2027 계획 한 보드 통합**
  - [x] 기본 비주얼 테마 확정: **연말 영수증 (Year-End Receipt)** + **다크모드(라이트/다크 영수증 전환)** 지원
  - [ ] 기본 노출 섹션 5~6개 및 전체 프리셋 섹션 목록 확정
  - [ ] 사진 업로드 / 비율 프리셋(포스터·스토리·피드) V1 포함 여부 결정
- [ ] 간단한 와이어프레임 스케치 (모바일 화면 기준 + 데스크톱 화면 기준)
  - [ ] 상단 헤더 (연도/닉네임, 테마 버튼, 미리보기/저장 버튼)
  - [ ] 메인 보드 (섹션 카드 리스트/그리드 + 하단 `+ 섹션 추가` 버튼)
  - [ ] 미리보기 & 저장/공유 모달

## Phase 1. 프로젝트 초기 세팅 (완료)
- [x] 프론트엔드 프로젝트 생성 (`Vite + React + TypeScript`)
- [x] Tailwind CSS, `lucide-react`, `zustand`, `@dnd-kit/*`, `modern-screenshot`, `lz-string` 설치
- [x] 웹폰트 세팅 (Pretendard + JetBrains Mono)
- [x] 폴더 구조 및 TypeScript 데이터 스키마(`SectionItem`, `ReceiptBoard`) 정의
- [x] 기본 질문 프리셋 데이터(`src/data/presets.ts`) 및 샘플 데이터 작성

## Phase 2. 핵심 에디터 & 상태 저장 구현 (완료)
- [x] Zustand 스토어 구현 (`localStorage` `persist` 연동)
  - [x] 섹션 값 수정, 닉네임 변경 액션
  - [x] 샘플 데이터 채우기 / 전체 초기화 액션
- [x] 섹션 타입별 카드 컴포넌트 구현 (`short-text`, `long-text`, `list`, `tags`, `rating`, `awards`, `two-column`)
- [x] 섹션 제목 직접 수정 기능 및 빈 값 placeholder 처리

## Phase 3. 섹션 레이아웃 커스터마이징 구현 (완료)
- [x] **순서 변경 (Reorder)**: `@dnd-kit/sortable` 드래그 앤 드롭 + 모바일/접근성용 위/아래 이동 버튼
- [x] **삭제 & 복구 (Delete & Undo)**: 섹션 삭제 버튼 + `실행 취소(Undo)` 토스트
- [x] **섹션 추가 (Add Section)**: `+ 섹션 추가` 네이티브 `<dialog>` 모달 (16종 프리셋 + 자유 섹션 생성)
- [x] **레이아웃 & 다크모드**: 카드 폭 토글 (`1칸 반폭` ↔ `2칸 전체폭`) + 라이트/다크 영수증 전환

## Phase 4. 미리보기, 이미지 저장 & 공유 구현 (완료)
- [x] **결과물 전용 렌더링 뷰 (`ReceiptExportCanvas`)** 구현 (편집 UI 제외, 빈 섹션 숨김, 바코드 푸터)
- [x] **비율 프리셋 전환** (`긴 영수증` / `인스타 스토리 9:16` / `피드 4:5`) + **출력용 라이트/다크 영수증 선택**
- [x] **이미지 생성 & 다운로드**: `document.fonts.ready` 대기 후 `modern-screenshot` 2x PNG 저장 + iOS Safari 길게 눌러 저장 폴백
- [x] **공유 기능**: `navigator.share` 이미지 파일 공유, `lz-string` URL 해시 읽기 전용 링크 공유(`SharedView`), 이미지/텍스트 클립보드 복사

## Phase 5. UX 폴리싱 & 크로스 브라우저 테스트
- [ ] 모바일(iOS Safari, Android Chrome) 및 데스크톱(Chrome, Safari) 실기기 테스트
  - [ ] 드래그 앤 드롭과 페이지 스크롤 충돌 여부 점검
  - [ ] 이미지 캡처 시 폰트 깨짐, 그림자 잘림, 이모지 렌더링 점검
- [ ] 빈 상태(모든 섹션 삭제 시), 긴 텍스트 줄바꿈, `localStorage` 용량 예외 처리
- [ ] SEO 및 링크 미리보기용 OG 메타태그(`og:title`, `og:description`, `og:image`) 추가

## Phase 6. 배포 및 V2 확장 (선택)
- [ ] Vercel 또는 Cloudflare Pages로 배포 (HTTPS 필수 확인)
- [ ] 배포된 URL에서 실제 카톡/인스타 스토리 공유 테스트
- [ ] *(V2 확장 아이디어)*
  - [ ] JSON 파일로 내보내기/불러오기 (기기 간 백업)
  - [ ] URL 압축 또는 DB 연동 기반 읽기 전용 링크 공유
  - [ ] 스티커/이모지 꾸미기 기능
