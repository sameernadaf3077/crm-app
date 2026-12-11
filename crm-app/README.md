# Pulse CRM

A responsive, frontend-only CRM built with React. It runs entirely in the browser against a
mock REST API (localStorage + simulated latency and errors), so it can be deployed as a static site.

**Live demo:** _add your Vercel / Netlify URL here_

## Features

- **Auth:** login with "Remember me", protected routes, role-based access (Admin, Manager, Sales), automatic logout on expired sessions, cross-tab logout
- **Contacts:** URL-driven search, filter, sort and pagination; create, edit and delete with server-style validation
- **Deals:** Kanban pipeline with drag-and-drop and a keyboard/touch-friendly menu; optimistic moves with rollback
- **Tasks:** due-date groups (overdue, today, upcoming), optimistic completion, dependent contact/deal selects
- **Dashboard:** stat cards, four Recharts charts, a "needs attention" panel and an activity feed
- **Quality:** code splitting, error boundaries, skeleton/empty/error states everywhere, accessible UI

## Tech stack

React 19 + Vite · JavaScript (no TypeScript) · Tailwind CSS v4 · React Router · Redux Toolkit
(client state) · TanStack Query (server state) · Axios · React Hook Form + Zod · Recharts · Sonner

## Getting started

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

## Demo accounts

| Email | Password | Role |
|---|---|---|
| admin@pulsecrm.dev | Admin@123 | Admin (sees Developer tools, can delete) |
| manager@pulsecrm.dev | Manager@123 | Manager (can delete contacts/deals) |
| sales@pulsecrm.dev | Sales@123 | Sales Rep (cannot delete contacts/deals) |

## Environment variables

See `.env.example` for the full, commented list. The important one is `VITE_USE_MOCK_API`.

## Architecture

```
Component -> custom hook (TanStack Query) -> service -> axios -> mock adapter -> mock server -> localStorage
```

- **Server state vs client state.** Contacts, deals and tasks live in TanStack Query. Redux holds
  only the session and UI state.
- **Feature folders.** `src/features/<domain>` holds components, hooks, schemas and services for one
  domain. `src/components/ui` holds domain-free building blocks.
- **URL is the state** for list filters, so refresh, Back/Forward and shared links work.
- **Everything derived stays derived.** Totals, groups and chart series are computed from cached
  lists, never stored.
- **Permissions as data.** One `PERMISSIONS` map drives `can()` and `<Can>`. Frontend checks only
  hide UI: a real server must enforce them.
- **Lazy loading.** Every page is a separate chunk. Recharts and the mock backend load on demand.

## Moving to a real backend

1. Set `VITE_USE_MOCK_API=false` and `VITE_API_BASE_URL` to your API.
2. Compare real responses with the shapes documented in `src/services/*Service.js`
   (`{ data, meta }` for lists, `{ data }` for one record, `{ message, errors }` for failures).
3. Remove `src/services/mock`, the demo-accounts box in `LoginForm`, the **API Lab** and **UI Kit**
   routes, and the demo-data card in Settings.
4. Store the session token in an httpOnly cookie set by the server instead of localStorage.

## Deployment

Static hosting works anywhere, but the host must serve `index.html` for unknown paths (SPA routing).

- **Vercel:** import the repo. `vercel.json` already contains the rewrite.
- **Netlify:** import the repo. Build command `npm run build`, publish directory `dist`.
  `public/_redirects` is copied into the build automatically.
- Set the same variables as in `.env.example` in the host's dashboard. They are baked in at build time.

## Accessibility notes

Skip link, landmarks, focus moved to the page on navigation, labelled controls, `aria-sort` on
sortable headers, text alternatives for charts, keyboard alternative to drag-and-drop, and reduced
motion respected in charts.

## Known limitations

- The mock API is single-user and lives in one browser's localStorage.
- Drag-and-drop uses native HTML5 events (not available on touch screens): use the card menu there.
- "Won revenue" uses a deal's `updatedAt` as a stand-in for a close date.