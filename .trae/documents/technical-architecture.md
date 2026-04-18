## 1. Architecture Design

```mermaid
flowchart LR
  A["Browser (User)"] --> B["Laravel Web App"]
  B --> C["UI Layer (Inertia + React)"]
  B --> D["Application Layer (Controllers/Actions)"]
  D --> E["Services (AI, SQL Safety, Export)"]
  E --> F["Query Runner (Read-only DB user)"]
  F --> G["MySQL/MariaDB (Target DB)"]
  E --> H["OpenAI API"]
  D --> I["App DB (Users, Connections, History)"]
```

## 2. Technology Description
- Backend: PHP 8.3 + Laravel 11
- Frontend: Inertia.js + React 18 + Tailwind CSS
- Auth: Laravel Breeze (Inertia React preset)
- Queue/Jobs: Laravel queue (database driver initially), optional Redis later
- App Database: SQLite for local dev, MySQL for production (configurable)
- Target Database Connectivity: MySQL/MariaDB connections via Laravel database manager with dynamic connections
- AI Provider: OpenAI (chat completions)
- Charts: Chart.js or Recharts (final choice during implementation based on existing packages)
- Exports: CSV via streamed response; PDF via DOMPDF wrapper package
- Secrets: AI keys + connection passwords stored encrypted in app DB

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| /login | Sign in |
| /connections | List/manage DB connections |
| /connections/create | Create connection |
| /connections/{id} | View connection details + schema snapshot |
| /chat | Natural language → SQL generation and execution |
| /explore/{queryRunId} | Results view + visualization + exports |
| /history | Query run history |
| /admin | Admin settings and audit log |

## 4. API Definitions

### 4.1 Generate SQL
- Method: POST
- Route: /api/ai/generate-sql

Request:
```ts
export type GenerateSqlRequest = {
  connectionId: string;
  prompt: string;
  schemaSnapshotVersion?: string;
  preferences?: {
    maxRows?: number;
    timezone?: string;
  };
};
```

Response:
```ts
export type GenerateSqlResponse = {
  sql: string;
  dialect: "mysql";
  explanation: string;
  safety: {
    classification: "safe" | "needs_review" | "blocked";
    reasons: string[];
  };
};
```

### 4.2 Execute SQL (Approved)
- Method: POST
- Route: /api/query/execute

Request:
```ts
export type ExecuteSqlRequest = {
  connectionId: string;
  sql: string;
  approved: true;
};
```

Response:
```ts
export type ExecuteSqlResponse = {
  queryRunId: string;
  columns: { name: string; type?: string }[];
  rows: Record<string, unknown>[];
  meta: {
    rowCount: number;
    truncated: boolean;
    durationMs: number;
  };
};
```

### 4.3 Export CSV
- Method: GET
- Route: /exports/{queryRunId}.csv

### 4.4 Export PDF
- Method: GET
- Route: /exports/{queryRunId}.pdf?chartId={chartId}

## 5. Server Architecture Diagram

```mermaid
flowchart TD
  A["Controller"] --> B["Action (Use Case)"]
  B --> C["AI SQL Service"]
  B --> D["SQL Policy Service"]
  B --> E["Query Runner Service"]
  B --> F["Export Service"]
  C --> G["OpenAI Client"]
  E --> H["Dynamic DB Connection Factory"]
  H --> I["Target DB"]
  B --> J["Repositories (Eloquent)"]
  J --> K["App DB"]
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
  USERS ||--o{ DB_CONNECTIONS : owns
  USERS ||--o{ QUERY_RUNS : creates
  QUERY_RUNS ||--o{ CHARTS : has
  USERS ||--o{ AUDIT_EVENTS : triggers

  USERS {
    string id
    string name
    string email
    string password
  }

  DB_CONNECTIONS {
    string id
    string user_id
    string name
    string driver
    string host
    int port
    string database
    string username
    text password_encrypted
    text schema_snapshot_json
    datetime last_tested_at
  }

  QUERY_RUNS {
    string id
    string user_id
    string db_connection_id
    text prompt
    text sql
    string status
    int duration_ms
    int row_count
    bool truncated
    datetime created_at
  }

  CHARTS {
    string id
    string query_run_id
    string name
    string type
    json config_json
    datetime created_at
  }

  AUDIT_EVENTS {
    string id
    string user_id
    string type
    json meta_json
    datetime created_at
  }
```

### 6.2 Data Definition Language
Implementation uses Laravel migrations for all tables. Key rules:
- Encrypt sensitive connection fields at rest (passwords, optional hostnames)
- Avoid storing full result sets long-term by default; store a small sample + metadata, re-run on demand for exports
- Enforce per-connection policy flags (read-only, allowed schemas) and global limits (max rows, timeout)
