# AI SQL Chat for Laravel

A Laravel + Inertia (React) app that lets you connect to MySQL/MariaDB databases, ask questions in natural language, generate read-only SQL via OpenAI, and explore/export results.

## Tech stack

- Backend: Laravel 13 (PHP 8.3)
- Frontend: Inertia + React + Tailwind + Vite
- AI: openai-php/laravel
- Charts: Chart.js + react-chartjs-2
- PDF: barryvdh/laravel-dompdf

## Features

- User authentication (Laravel Breeze)
- Saved, user-scoped DB connections (password stored encrypted)
- Schema snapshot via `information_schema` (used to ground SQL generation)
- Natural language → SQL + explanation (single-statement MySQL SELECT)
- Read-only safety policy (blocks non-SELECT, multi-statement, and dangerous keywords)
- Query execution with enforced row limit and best-effort server-side timeout
- Explore page with results table, quick chart preview (bar/line/pie), and exports (CSV/PDF)
- Query history + basic audit logging

## Requirements

- PHP 8.3+, Composer
- Node.js + npm
- OpenAI API key
- Access to a MySQL/MariaDB database you want to query

## Local setup

1. Install dependencies

```bash
composer install
npm install
```

2. Create your `.env`

```bash
cp .env.example .env
php artisan key:generate
```

3. Configure environment

- Set `OPENAI_API_KEY` in `.env`
- Optional tuning:
  - `AI_SQL_OPENAI_MODEL` (default: `gpt-4o-mini`)
  - `AI_SQL_MAX_ROWS` (default: `500`)
  - `AI_SQL_TIMEOUT_MS` (default: `8000`)

4. Migrate and run

```bash
php artisan migrate
npm run dev
php artisan serve
```

Alternative: one command dev runner

```bash
composer run dev
```

## Usage

1. Register / sign in
2. Connections → Add connection → Save → Test (captures schema snapshot)
3. Chat → Ask a question → Generate SQL → Review safety + edit SQL if needed → Run query
4. Explore → View results → Build chart → Export CSV/PDF

## Safety notes

- Only `SELECT` queries are allowed (`WITH … SELECT` is allowed).
- Multiple statements are blocked (no semicolons).
- A row limit is enforced by appending/updating `LIMIT`.
- The app attempts to set MySQL `MAX_EXECUTION_TIME` per session.

## License

MIT
