# Modules, State & Routing Reference (Frontend)

This reference documents the repository layout, module dependencies, routing guards, state stores, custom hooks, and environment variables of the **MKK AI Agent Frontend**.

---

## 1. Repository Layout

```text
frontend/
├── vite.config.ts              # Vite dev server (:3000) & /api, /uploads proxy to :8000
├── tailwind.config.js          # Tailwind CSS v4 configuration
├── src/
│   ├── main.tsx / App.tsx      # QueryClientProvider, ToastContainer, AppRoutes
│   ├── common.ts               # QUERY_KEYS, asset URL helpers, shared constants
│   ├── routes/AppRoutes.tsx    # React Router v7 routes & middleware guards
│   ├── lib/                    # fetchService.ts, authRedirect.ts, clearSession.ts, queryClient.ts
│   ├── stores/                 # Zustand: UserStore.ts, AppStore.ts, StreamStore.ts
│   ├── context/                # ConversationContext, UserContext
│   ├── hooks/                  # 10 custom hooks (SSE, config, attachments, reCAPTCHA, etc.)
│   ├── schemas/                # Zod validation schemas (auth, agent, tool, provider, user, conv)
│   ├── types/                  # TypeScript types (stream, conversation, user, fetch, components)
│   ├── layouts/                # User Layout & AdminLayout shells (Header, NavBar, Footer)
│   ├── page/                   # Route pages: auth/, user/, admin/
│   └── components/             # Feature UI: auth/, user/chats/, user/tools/, user/settings/, admin/, ui/, common/
├── CHANGELOG.md                # Git-history changelog
└── README.md                   # Repository entry point
```

---

## 2. Module Dependency Graph

```mermaid
flowchart LR
    Main["main.tsx / App.tsx"] --> Routes["routes/AppRoutes.tsx"]
    Routes --> Guards["authMiddleware / authAdminMiddleware"]
    Routes --> Pages["page/{auth,user,admin}/"]
    Pages --> Comps["components/{auth,user,admin,ui}/"]
    Pages --> Hooks["hooks/ (SSE, Config, Providers)"]
    Comps --> Hooks
    Hooks --> Fetch["lib/fetchService.ts"]
    Hooks --> Stores["stores/ (User, App, Stream)"]
    Hooks --> Ctx["context/ (Conversation, User)"]
    Fetch --> Clear["lib/clearSession.ts"]
    Fetch --> Proxy["Vite Proxy (/api -> :8000)"]
```

---

## 3. Routing & Middleware Guards (`src/routes/AppRoutes.tsx`)

| Path                                                                   | Page                                                    | Guard / Layout                                           |
| ---------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------- |
| `/auth/login`, `/auth/signUp`, `/auth/reset`, `/auth/verify-email/:id` | `Login`, `SignUp`, `ResetPassword`, `EmailVerification` | `authRedirectMiddleware` (redirects authenticated users) |
| `/auth/oauth/callback`                                                 | `OAuthCallback`                                         | Public (outside `authRedirectMiddleware`)                |
| `/share/:id`                                                           | `SharedConversation`                                    | Public                                                   |
| `/privacy`                                                             | `privacy`                                               | Public                                                   |
| `/new`, `/:id`                                                         | `Conversation`                                          | `authMiddleware` + `Layout`                              |
| `/tools`                                                               | `Tools` (User)                                          | `authMiddleware` + `Layout`                              |
| `/admin/dashboard`                                                     | `Dashboard`                                             | `authAdminMiddleware` (`roleId == 1`) + `AdminLayout`    |
| `/admin/providers`                                                     | `Providers`                                             | `authAdminMiddleware` + `AdminLayout`                    |
| `/admin/tools`                                                         | `Tools` (Admin)                                         | `authAdminMiddleware` + `AdminLayout`                    |
| `/admin/user`                                                          | `User`                                                  | `authAdminMiddleware` + `AdminLayout`                    |

---

## 4. Tools, Agents CRUD & Client Validation

### Admin Tools & Agents (`src/page/admin/Tools.tsx`)

- **Tools CRUD**: `ToolFormModal` (`src/schemas/toolSchema.ts`: `name` `1–120` chars, `status` `ACTIVE | INACTIVE`) → `POST /tool`, `PUT /tool/:id`, `PATCH /tool/:id/status`, `DELETE /tool/:id`.
- **Agents CRUD**: `AgentFormModal` + `DynamicFieldBuilder` (`src/schemas/agentSchema.ts`):
  - `name` (`1–120`), `description` (max `2000`), `systemPrompt` (`min 1`), `temperature` (`0.1–1.0`), `maxTokens` (`4096–32768`), `status` (`ACTIVE | INACTIVE`), `inputFields` (`1–5`, case-insensitive unique `key` matching `/^[a-zA-Z0-9_]+$/`).
  - `SELECT` fields require non-empty, unique newline-delimited options (`SelectOptionsEditor`).
  - Submits as `FormData` (`POST /agent`, `PUT /agent/:id`) with `JSON.stringify(inputFields)`, optional `thumbnail` file, or `removeThumbnail: "true"`.
  - Both invalidate `["admin", "tools"]` and `["user", "tools"]`.

### User Dynamic Execution (`src/components/user/tools/AgentExecutionDialog.tsx`)

- Fetches `GET /agent/:id` on open; renders `SMALL_TEXT`, `LONG_TEXT`, `SELECT`, `DOCUMENT`, `IMAGE`, and `FILE` inputs.
- Validates `selectedModelId`, required fields, `SELECT` option membership, and file size/extensions against `useAppConfig()`.
- Creates conversation via JSON `POST /conversation/create`, then navigates to `/:convId` with `location.state.autoStream` for `Conversation.tsx` to stream via `FormData` `POST /conversation/generate-stream`.

---

## 5. State Stores, Contexts & Custom Hooks

### Zustand Stores (`src/stores/`)

- **`useUserStore`** (persisted `"user"`): `user` profile (`id`, `roleId`, etc.) and `accessToken`.
- **`useAppStore`** (persisted `"mkk_agent"`): Sidebar `navBarOpen` state.
- **`useStreamStore`** (ephemeral): `activeStreamIds`, `streamingStartedIds`, and per-`convId` input `drafts` (`prompt`, `files`, `existingAttachments`, `editId`).

### React Contexts (`src/context/`)

- **`ConversationContext`**: `isEdit`, `editData`, and `selectedModelId`.
- **`UserContext`**: `isSettingsOpen`, `activeSettingTab`, and `searchModelOpen`.

### Custom Hooks (`src/hooks/`)

- `useConversationStream.ts` — Probes `/conversation/stream/:id/status` & manages `EventSource` SSE connection (`ping`, `replay`, `stream`, `end`, `stopped`, `error`).
- `useBackgroundStreamWatcher.ts` — Syncs `/conversation/active-streams` and polls background streams every 3s.
- `useAppConfig.ts` — Fetches runtime upload & agent field limits from `GET /api/config`.
- `useActiveProviders.ts` — Fetches active providers and models for `ChatHeader`.
- `useAttachmentUrl.ts` — Authenticated blob URL loader for `FilePreviewModal` (`useAttachmentBlobUrl`).
- `useRecaptcha.ts` — Loads Google reCAPTCHA v3 script when `VITE_RECAPTCHA_SITE_KEY` is set.
- `useInfinityScroll.tsx`, `useDebounce.tsx`, `useBreakpoint.tsx`, `useOutsideClick.tsx` — UI utilities.

---

## 6. Environment Variables (`.env.example`)

| Variable                  | Purpose                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| `VITE_BACKEND_URL`        | Backend base URL for Vite dev proxy (`/api` and `/uploads`, default `http://localhost:8000`) |
| `VITE_RECAPTCHA_SITE_KEY` | Optional Google reCAPTCHA v3 site key for Login & SignUp                                     |
