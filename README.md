# Site Progress and Quality Reporting Dashboard

A standalone, full-stack web application for managing and reporting on construction site progress, quality, risks, and action items. The system is designed to work entirely offline, stores all data in a local SQLite database, and exports delivery-ready outputs in Excel (XLSX) and Power BI formats.

---

## Background

This project was built to cover the core responsibilities of a site-based Project Coordinator or Data Analyst role on a construction project. It addresses the two primary reporting modes used on most projects — Microsoft Excel and Power BI — and provides a single place to capture, validate, analyse, and export all site reporting data without relying on external cloud services.

The dataset used to seed the application is sourced from the World Bank Projects and Operations public API (https://search.worldbank.org), which provides real infrastructure project data across transport, urban, energy, and structural sectors. This data is transformed into construction activity records at startup.

---

## Features

### Modules

**Dashboard**
Live KPI overview showing overall planned vs. actual progress, open actions count, active risk count, open NCRs, discipline-level progress bars, weekly trend line, and a table of real World Bank projects loaded from the database.

**Progress Tracker**
Track planned and actual percentage completion per discipline and activity. Supports inline editing of actual progress values with immediate API persistence. Exports per-dataset CSV and contributes to the Power BI package.

Disciplines covered: Civil, Structural, Mechanical, Electrical, Instrumentation, Piping, HSE, QA/QC.

**Action Items Register**
Full CRUD register for action items with status (Open, In Progress, Closed, On Hold), priority (Low, Medium, High, Critical), discipline assignment, owner, due date, and source (Meeting, Inspection, Report, Manual). Overdue detection runs on every load against the server date.

**Risk Register**
5x5 probability-impact risk matrix with computed risk score (stored column in SQLite), risk level classification (Low, Medium, High, Extreme), mitigation field, owner, review dates, and status tracking (Active, Mitigated, Closed, Accepted). Risks are ordered by score descending on every query.

**Quality Register**
Manages NCRs (Non-Conformance Reports), Punch items, Inspections, and Observations. Each item has a severity grade (Minor, Major, Critical), location, raised-by and assigned-to fields, and a close-out date recorded on status change.

**Reporting Engine**
Generates a multi-section PDF report (via jsPDF) from live database data, covering executive summary, progress by discipline, open critical and high actions, and a look-ahead section. Also provides a one-click Excel report export from the backend.

**Excel and Power BI Integration**
The central export hub. Provides two export types:

- Power BI Package: A single XLSX workbook with six sheets (Progress, Action Items, Risks, Quality, Projects, Summary), each formatted as a flat header-first table with computed columns such as `variance_pct`, `is_overdue`, and `performance_status`. This file is designed to be connected directly to Power BI Desktop via Get Data > Excel.
- Formatted Report: A multi-sheet Excel workbook with a cover summary page, discipline progress table, open actions list, active risks list, and open quality items. Suitable for client or management distribution.

**Dataset Builder**
View, filter, import, and export raw tables. Supports XLSX import with field validation and CSV export per dataset. Useful for bulk data entry or data migration.

**Meeting Minutes**
Record meeting title, date, location, attendees, agenda items, and full minutes text. Action items can be linked by ID to create a traceable connection between meeting decisions and the action register.

**Document Hub**
Metadata registry for project documents (drawings, specs, reports, procedures, certificates) with discipline and type filtering, version tracking, and tag-based search.

**Template Library**
Editable library of process templates including the weekly progress report template, NCR form, toolbox talk record, data quality validation SOP, and monthly management report template. Content is stored in the database and editable in-browser.

---

## Architecture

```
Frontend (React + Vite)          Backend (Express + TypeScript)
        |                                    |
        | HTTP via Vite proxy (/api)         |
        +----------------------------------->+
                                             |
                                     SQLite (WAL mode)
                                     backend/data/site_reporting.db
```

The frontend and backend are kept in separate directories with separate `package.json` files. In development, Vite proxies all `/api` requests to the backend on port 3456. In production, the Express server serves the built frontend static files directly, making it a single-process deployment.

---

## Tech Stack

### Frontend

| Package | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety across all components and API calls |
| Vite | Build tool and development server |
| Tailwind CSS 4 | Utility-first styling |
| React Router DOM 7 | Client-side routing |
| TanStack Query (React Query) 5 | Server state management, caching, loading/error states |
| Recharts | Charts — line, bar, progress visualisations |
| React Hook Form + Zod | Form handling and schema validation |
| SheetJS (xlsx) | Client-side XLSX import parsing |
| jsPDF + jspdf-autotable | PDF report generation in the browser |
| Lucide React | Icon library |
| Zustand | Local UI state (supplemental) |

### Backend

| Package | Purpose |
|---|---|
| Express 4 | HTTP server and routing |
| TypeScript | Type safety |
| better-sqlite3 | Synchronous SQLite driver — WAL mode, 64 MB page cache |
| tsx | TypeScript execution and hot reload for development |
| Zod | Request body validation on all POST/PATCH routes |
| node-cache | In-memory LRU cache (30-second TTL on dashboard aggregations) |
| compression | Gzip all API responses |
| express-rate-limit | 300 requests per minute per IP |
| SheetJS (xlsx) | Server-side XLSX generation for export endpoints |
| cors | Cross-origin policy for development |

---

## Database

SQLite is used as the embedded database. No separate database server is required. The file is stored at `backend/data/site_reporting.db` and is excluded from version control.

### Tables

- `projects` — World Bank project metadata (id, name, country, sector, amount, dates, lead, objective)
- `progress` — Construction activity progress per project and discipline (planned_pct, actual_pct, week)
- `actions` — Action items with priority, status, owner, due date, source
- `risks` — Risk register with probability, impact, computed risk_score (stored generated column), mitigation
- `quality` — NCR, Punch, Inspection, Observation items with severity and close-out tracking
- `meetings` — Meeting minutes with JSON-serialised attendees, agenda, and action item ID links
- `documents` — Document metadata with JSON-serialised tags
- `templates` — Process template content stored as plain text
- `seed_meta` — Tracks seed version to avoid re-seeding on restart

All filter columns are indexed. The `risk_score` column is a SQLite generated column (`probability * impact` stored) so it is always consistent without application-layer computation.

### Seeding

On first startup the backend fetches up to 50 real infrastructure projects from the World Bank Projects API (`search.worldbank.org/api/v2/projects`). If the API is unavailable, 30 embedded real World Bank project records (with verified IDs) are used as the fallback. Construction activities are derived from each project's sector, generating 498 progress records across disciplines. Risks, quality items, actions, meetings, documents, and templates are seeded with realistic construction site data.

---

## API Reference

All endpoints are under `/api`. The Vite proxy forwards these in development; in production Express serves them directly.

### Stats

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/stats | Dashboard aggregations — progress, actions, risks, quality KPIs, weekly trend, risk matrix |
| GET | /api/stats/projects | Per-project summary with activity count, planned and actual averages |
| GET | /api/health | Health check — returns status, timestamp, and uptime |

### Progress

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/progress | Paginated list. Query: discipline, week, projectId, page, limit |
| GET | /api/progress/summary | Discipline-level averages (planned, actual, count) |
| PATCH | /api/progress/:id | Update actual_pct and updated_by |
| POST | /api/progress | Create new activity record |

### Actions

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/actions | Paginated list. Query: status, priority, discipline, overdue, page, limit |
| POST | /api/actions | Create action item |
| PATCH | /api/actions/:id | Update status, priority, owner, due date. Closed status auto-sets closed_at |
| DELETE | /api/actions/:id | Delete action item |

### Risks

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/risks | Paginated list ordered by risk_score descending. Query: level, status, discipline |
| POST | /api/risks | Create risk. risk_level computed server-side from probability x impact |
| PATCH | /api/risks/:id | Update status, mitigation, probability, impact. risk_level recomputed |
| DELETE | /api/risks/:id | Delete risk |

### Quality

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/quality | Paginated list ordered by severity. Query: type, status, discipline, severity |
| POST | /api/quality | Create quality item |
| PATCH | /api/quality/:id | Update status, assigned_to, due_date. Closed status auto-sets closed_at |

### Meetings, Documents, Templates

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/meetings | Paginated list ordered by date descending |
| GET | /api/meetings/:id | Single meeting with hydrated JSON fields |
| POST | /api/meetings | Create meeting |
| GET | /api/documents | Filtered list. Query: discipline, type, search |
| POST | /api/documents | Register document metadata |
| GET | /api/templates | All templates ordered by category |
| POST | /api/templates | Create template |
| PATCH | /api/templates/:id | Update content, version, last_updated_by |

### Export

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/export/powerbi | Downloads XLSX with six sheets (Progress, Action Items, Risks, Quality, Projects, Summary) — ready for Power BI Desktop |
| GET | /api/export/report?period= | Downloads formatted Excel report with cover summary, open actions, active risks, open quality items |
| GET | /api/export/csv?source= | Downloads CSV for a single table (progress, actions, risks, quality, documents) |

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher

### Installation

Clone the repository and install dependencies for both the frontend and backend.

```bash
git clone https://github.com/saidulIslam1602/Site-Progress-and-Quality-Report-Dashboard.git
cd Site-Progress-and-Quality-Report-Dashboard

# Install frontend dependencies
npm install

# Install backend dependencies
npm install --prefix backend
```

### Running in Development

The following command starts both the backend API server (port 3456) and the Vite development server (port 5173) concurrently.

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

On first startup the backend will attempt to fetch real project data from the World Bank API. This takes a few seconds. If no internet connection is available it falls back to the embedded dataset automatically. The database file is created at `backend/data/site_reporting.db`.

To start each server separately:

```bash
# Backend only
npm run dev:api

# Frontend only
npm run dev:ui
```

### Building for Production

```bash
# Build frontend static files
npm run build

# Start the production server (serves API + frontend on port 3456)
npm start
```

The Express server in production mode serves the built React app as static files, so only one process is needed.

To change the port:

```bash
PORT=8080 npm start
```

---

## Project Structure

```
.
├── backend/
│   ├── data/                      # SQLite database file (git-ignored)
│   └── src/
│       ├── db/
│       │   ├── client.ts          # SQLite connection, WAL mode, pragmas
│       │   ├── schema.ts          # CREATE TABLE statements and indexes
│       │   └── seed.ts            # World Bank API fetch and database seed
│       ├── middleware/
│       │   ├── cache.ts           # In-memory LRU cache middleware
│       │   └── error.ts           # Centralised error and 404 handlers
│       ├── routes/
│       │   ├── actions.ts
│       │   ├── documents.ts
│       │   ├── exportRoutes.ts    # XLSX and CSV export endpoints
│       │   ├── meetings.ts
│       │   ├── progress.ts
│       │   ├── quality.ts
│       │   ├── risks.ts
│       │   ├── stats.ts           # Dashboard aggregation queries
│       │   └── templates.ts
│       └── index.ts               # Express app entry point
├── src/
│   ├── components/
│   │   ├── Layout.tsx             # Sidebar navigation and app shell
│   │   ├── PageHeader.tsx
│   │   └── StatusBadge.tsx
│   ├── lib/
│   │   └── api.ts                 # Typed API client for all backend endpoints
│   ├── pages/
│   │   ├── ActionItems.tsx
│   │   ├── Dashboard.tsx
│   │   ├── DatasetBuilder.tsx
│   │   ├── DocumentHub.tsx
│   │   ├── MeetingMinutes.tsx
│   │   ├── PowerBIIntegration.tsx
│   │   ├── ProgressTracker.tsx
│   │   ├── QualityRegister.tsx
│   │   ├── ReportingEngine.tsx
│   │   ├── RiskRegister.tsx
│   │   └── TemplateLibrary.tsx
│   ├── store/
│   │   └── index.ts               # Zustand store for local UI state
│   ├── types/
│   │   └── index.ts               # Shared TypeScript interfaces
│   ├── utils/
│   │   └── excelExport.ts         # Client-side XLSX export utilities
│   ├── App.tsx
│   └── main.tsx
├── package.json                   # Root scripts and frontend dependencies
└── vite.config.ts                 # Vite config with /api proxy to backend
```

---

## Export Workflow

### Power BI Desktop Connection

1. Click the "Power BI Package" button on the Excel and Power BI page.
2. Save the downloaded `powerbi_package_<date>.xlsx` file.
3. Open Power BI Desktop and select Get Data > Excel Workbook.
4. Select the downloaded file and load the sheets as separate tables.
5. Use the Summary sheet to verify counts, then build visuals from the Progress, Action Items, Risks, and Quality tables.

Each table in the XLSX has human-readable column headers, an applied auto-filter, and computed columns that are ready to use as measures or slicers without transformation in Power Query.

### Excel Report for Distribution

1. On the Reporting Engine page, select the reporting period from the period selector.
2. Click the "Excel Report" button.
3. The backend generates a formatted workbook from live database data at the time of the request.
4. The workbook contains a cover summary sheet, open actions sheet, active risks sheet, and open quality items sheet.

---

## Data Validation

Input validation is applied at two layers:

**Backend (Zod schemas):** Every POST and PATCH request is validated against a Zod schema before the database is touched. Invalid requests receive a 400 response with field-level error details. This prevents malformed data from entering the database regardless of where the request originates.

**Frontend (React Hook Form + Zod):** All forms in the UI validate against the same rules before submission, giving immediate feedback to the user without a round-trip to the server.

---

## Performance Considerations

- SQLite is running in WAL (Write-Ahead Logging) mode, which allows concurrent reads while a write is in progress. This is appropriate for a site dashboard with multiple users reading simultaneously.
- The `/api/stats` endpoint (which powers the dashboard) is cached in memory for 30 seconds using node-cache. This avoids re-running aggregation queries across multiple tables on every page refresh.
- All filter columns (discipline, status, priority, week, risk_level) have explicit indexes. Query plans for the most common filtered list views complete in under 5ms on the seeded dataset.
- API responses are gzip-compressed. Typical JSON responses for paginated lists are under 10 KB compressed.
- The React Query client is configured with a 30-second stale time, matching the server cache TTL. Data is not re-fetched on every window focus or component mount, reducing unnecessary API calls.

---

## Known Limitations

- There is no user authentication. Anyone with access to the running application can read and modify all data. Adding authentication would require an auth middleware layer on the backend and a login flow on the frontend.
- SharePoint is not integrated. The Document Hub manages document metadata only and does not connect to any SharePoint tenant. Actual file storage would require Microsoft Graph API credentials and an OAuth flow.
- The system is designed for a single project context. Running multiple isolated projects would require either separate database files or a tenant/project_id column added to each table.
- File uploads are not supported. Documents are registered by metadata only. Binary file storage would require a configured disk path or object storage bucket.

---

## License

This project is for portfolio and demonstration purposes.
