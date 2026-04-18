## 1. Product Overview
A Laravel web app that connects to a MySQL/MariaDB database, lets users ask questions in natural language, converts questions into safe SQL, and returns results that can be visualized and exported.
- Purpose: make database exploration accessible to non-SQL users while keeping controls that prevent destructive queries and data leaks
- Value: faster ad-hoc reporting, lightweight BI-like exploration, and sharable exports (CSV/PDF)

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| User | Email + password | Manage own DB connections, run AI queries, view/export results, save charts |
| Admin | Seeded/admin-created | Manage users, enforce global limits/policies, view audit logs |

### 2.2 Feature Module
1. **Authentication**: login, logout, password reset
2. **Connections**: create/test/manage MySQL connections, schema introspection, access controls
3. **AI Query Chat**: natural language prompt → SQL proposal → user approval → execution → results
4. **Visualization**: table view + basic charts (bar/line/pie), saved visualizations
5. **History & Saved Items**: query history, favorites, rerun, notes
6. **Exports**: CSV export, PDF report export (table + chart + metadata)
7. **Admin Settings**: policies (read-only enforcement, limits), provider keys, audit log

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Sign in | Authentication | Email/password sign-in, password reset link, session-based auth |
| Connections | Connections | Add/edit/delete connections, test connection, preview tables/columns, set default connection |
| Chat | AI Query Chat | Prompt input, schema context display, generated SQL preview, explain-why panel, approval gate, run + results |
| Explore | Visualization | Table results, quick filters/sort, chart builder (x/y/series), save visualization, export CSV/PDF |
| History | History & Saved Items | List queries, status, duration, saved charts, rerun, pin/favorite, attach notes |
| Admin | Admin Settings | Manage users, global policies (max rows, timeouts), audit log, rotate AI keys |

## 3. Core Process
1. User signs in.
2. User creates a DB connection and runs a connection test.
3. App introspects schema (tables/columns) and stores a safe schema snapshot for prompting.
4. User asks a question in Chat.
5. App generates SQL + an explanation + a risk classification; app enforces read-only rules.
6. User reviews SQL and approves execution.
7. App executes SQL with limits/timeouts and shows results.
8. User visualizes results and exports CSV or PDF.
9. App records query history and audit events.

```mermaid
flowchart TD
  A["User signs in"] --> B["Create DB connection"]
  B --> C["Test connection"]
  C --> D["Schema introspection"]
  D --> E["Ask question in natural language"]
  E --> F["AI generates SQL + explanation"]
  F --> G["Policy checks (read-only, limits)"]
  G --> H["User approves SQL"]
  H --> I["Execute query (timeout + limit)"]
  I --> J["Show results table"]
  J --> K["Build chart"]
  J --> L["Export CSV"]
  K --> M["Export PDF report"]
  I --> N["Save history + audit log"]
```

## 4. User Interface Design

### 4.1 Design Style
- Theme: editorial dark UI with high-contrast data tables, muted neutrals, and a single accent color for actions
- Primary colors: near-black background with off-white text; accent (teal or electric amber) for primary actions
- Typography: distinctive display font for headings, highly legible sans-serif for body and tables
- Components: card-based layout, sticky top navigation, split-pane chat + schema sidebar, results in tabbed panel
- Motion: subtle transitions for query execution states and chart building interactions
- Icons: simple line icons, consistent stroke weight

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Connections | Manage connections | Table list, “Add connection” modal, test status badges, schema preview drawer |
| Chat | Prompt + SQL preview | Split layout, prompt composer, generated SQL editor, approval button, explanation panel, run status |
| Explore | Results + charts | Tabbed results (table/chart), chart builder form, saved chart list, export menu |
| History | Timeline list | Filterable list, metadata chips (rows/time), rerun button, pinned section |
| Admin | Policies | Forms for limits and toggles, audit log table with search |

### 4.3 Responsiveness
- Desktop-first with a two/three-column layout (schema + chat + results)
- Mobile adapts to stacked panels with persistent “Run” and “Export” actions
- Touch-friendly controls for chart builder and table scrolling
