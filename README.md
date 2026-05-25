# memokit — 마크다운 메모 & 태그 관리 PWA

> 마크다운 지원, 태그 분류, 핀고정 기능을 갖춘 경량 노트 관리 앱

## Features

- **메모 CRUD** — 제목 + 마크다운 본문으로 빠른 메모 작성
- **태그 관리** — 색상 태그 생성/삭제, 노트에 여러 태그 연결
- **핀고정** — 중요 메모 상단 고정
- **전문 검색** — 제목·본문 통합 검색
- **대시보드** — 총 메모 수, 핀 수, 태그 현황, 최근 메모 5개
- **PWA** — 오프라인 지원, 홈 화면 설치 가능

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.6 (App Router) |
| Database | SQLite via better-sqlite3 |
| ORM | Drizzle ORM |
| Styling | Tailwind CSS v4 |
| Validation | Zod |
| PWA | next-pwa |
| Testing | Jest + ts-jest |

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
npm install
```

### Database Setup

```bash
npx drizzle-kit migrate
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
npm start
```

### Tests

```bash
npm test
npm run test:coverage
```

## Project Structure

```
app/                  # Next.js App Router pages & API routes
components/           # UI components (note, tag, layout, ui)
repositories/         # Data access layer (Repository pattern)
lib/
  utils.ts            # Formatting helpers (cn, formatDate, truncate)
  validations/        # Zod schemas
db/
  schema.ts           # Drizzle table definitions
  migrations/         # SQL migration files
__tests__/            # Jest unit & integration tests
```

## License

MIT
