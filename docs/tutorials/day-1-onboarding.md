# Day-1 Developer Onboarding (Frontend)

This tutorial walks you through setting up the **MKK AI Agent Frontend** (`ai-agent-frontend`) locally, connecting it to the backend API, and verifying the core user and admin workflows.

> **Separate Repositories:** The backend lives in a separate repository (`ai-agent-backend`). Complete the [Backend Day-1 Onboarding](../../../backend/docs/tutorials/day-1-onboarding.md) first so the API is running on `http://localhost:8000`.

---

## 1. Prerequisites

- **Node.js**: v20+
- **npm**: v10+
- **Running Backend**: `ai-agent-backend` listening on `http://localhost:8000` (with PostgreSQL and Redis running).

---

## 2. Clone & Install Dependencies

```bash
git clone https://github.com/mkk-karthi/ai-agent-frontend.git
cd ai-agent-frontend
npm install
```

---

## 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Review `.env`:

| Variable                  | Default / Notes                                                                   |
| ------------------------- | --------------------------------------------------------------------------------- |
| `VITE_BACKEND_URL`        | `http://localhost:8000` — used by `vite.config.ts` to proxy `/api` and `/uploads` |
| `VITE_RECAPTCHA_SITE_KEY` | Optional in local dev; leave empty or set your Google reCAPTCHA v3 site key       |

---

## 4. Start the Development Server

```bash
npm run dev
```

Vite starts on **`http://localhost:3000`** (`vite --host --port 3000`) and automatically proxies `/api/*` and `/uploads/*` requests to `VITE_BACKEND_URL` (`http://localhost:8000`).

---

## 5. Verify Core Workflows

1. **Auth & OAuth2**:
   - Open `http://localhost:3000/auth/login`.
   - Sign in with a seeded account (or use **Continue with Google / GitHub** if configured on the backend).
2. **Chat & SSE Streaming**:
   - Navigate to `/new`, select an active model from the `Provider → Models` tree in `ChatHeader`, and send a prompt.
   - Verify token-by-token streaming, Markdown rendering, and attachment previews.
3. **Tools & Agents**:
   - Open `/tools`, select a seeded agent (e.g., under **Job Search**), fill in the dynamic form fields, and launch the conversation.
4. **Admin Portal** _(Admin users only, `roleId === 1`)_:
   - Open `/admin/dashboard`, `/admin/providers`, `/admin/tools`, and `/admin/user`.

---

## 6. Build & Lint Checks

```bash
# TypeScript project build + Vite production bundle
npm run build

# ESLint check
npm run lint
```

---

## Next Steps

- Understand the client state split, token refresh, and SSE lifecycle in [Architecture & Mental Models](../explanation/architecture-and-mental-models.md).
- Browse all routes, stores, hooks, and components in [Modules & State Reference](../reference/modules-and-state.md).
- Learn how to add routes, dynamic fields, and API queries in [Common Developer Tasks](../how-to/common-dev-tasks.md).
