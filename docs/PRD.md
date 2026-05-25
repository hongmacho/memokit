# memokit — 마크다운 메모 & 태그 관리 앱

## 서비스 개요

소규모 메모 캡처와 마크다운 기반 노트 정리를 위한 모바일 퍼스트 PWA.
빠른 메모 작성, 태그 분류, 핀고정, 전문 검색 기능을 제공한다.

## 타겟 사용자 페르소나

- 개발자·기획자 등 마크다운에 익숙한 지식 노동자
- 아이디어 캡처 후 태그로 빠르게 분류하고 싶은 1인 사용자
- 메모장 앱보다는 Notion보다는 가벼운 중간 지점을 원하는 사용자

## 핵심 기능 (MoSCoW)

### Must-have
- 메모 CRUD (제목 + 마크다운 본문)
- 태그 생성/삭제 및 노트-태그 연결
- 전문 검색 (제목 + 본문)
- 핀고정 (상단 고정)
- 대시보드 — 총 메모 수, 핀고정 수, 태그별 카운트, 최근 메모 5개

### Should-have
- 마크다운 실시간 미리보기
- 태그별 필터링

### Nice-to-have
- 색상별 태그 테마
- 메모 내보내기 (마크다운 파일)

## 기술 스택

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.6 (App Router, webpack mode) |
| Database | SQLite via better-sqlite3 |
| ORM | Drizzle ORM |
| Styling | Tailwind CSS v4 |
| Validation | Zod v4 |
| PWA | next-pwa |
| Testing | Jest + ts-jest |

## 데이터 모델

```
notes: id, title, content(markdown), isPinned, createdAt, updatedAt
tags: id, name, color, createdAt
note_tags: noteId, tagId (junction, CASCADE DELETE)
```

## 비기능 요구사항

- 오프라인 지원 (PWA Service Worker)
- 모바일 퍼스트 반응형 UI
- 80%+ 테스트 커버리지
- 타입 안전성 (strict TypeScript)
