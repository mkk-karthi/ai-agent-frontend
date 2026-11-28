# MKK AI Agent — Frontend Understanding & Development Guide

This is the single canonical guide for AI agents working in the **MKK AI Agent Frontend** repository (`React 19`, `TypeScript`, `Vite 8`, `Tailwind CSS v4`, `TanStack React Query v5`, `Zustand`). All rules, directory maps, workflows, and conventions below apply without exception.

---

## 1. Critical Rules

### 1.1 Environment Variables (`.env.example` Only)
- **ALWAYS maintain `.env.example`**: Whenever an environment variable (`import.meta.env.*`) is added, modified, or consumed, document it in `.env.example` with comments and safe placeholders.
- **NEVER touch `.env`**: Do not read, print, commit, or update `.env` files. Never place live secrets in `.env.example`.

### 1.2 Ask Clarification on Doubt
- **Never make unilateral assumptions**: If requirements, parameters, or design choices are ambiguous, pause and ask the user with clear options before editing code.

### 1.3 No Mutating Git Commands
- **NEVER run mutating git commands** (`git add`, `git commit`, `git push`, `git checkout`, `git reset`, `git rebase`, `git merge`, `git stash`, etc.) without explicit user permission.
- **Read-only git commands only** (`git status`, `git diff`, `git log`, `git branch`). Leave all edits in the working tree for user review.

### 1.4 Strict Repository Isolation
- Frontend and backend are separate, independent repositories. **NEVER** create shared/root docs or agent files outside `frontend/`.

### 1.5 Tailwind CSS v4 Unit Conventions
- **NEVER use arbitrary pixel classes** like `h-[100px]`, `min-h-[300px]`, `max-w-[150px]`, or `text-[10px]`.
- Always convert pixel values using `px / 4` (e.g., `100px` → `h-25`, `300px` → `min-h-75`, `150px` → `max-w-37.5`) and use standard typography utilities (`text-xs`, `text-sm`, `text-base`).

---

## 2. Project Structure

```text
frontend/
├── public/                             # Static public assets & favicon
├── src/
│   ├── assets/                         # Brand SVGs & logos
│   ├── components/
│   │   ├── admin/                      # Admin UI
│   │   │   ├── dashboard/              # ModelUsage, ProviderUsage, TokenUsage charts
│   │   │   ├── tools/                  # ToolCard, ToolFormModal, AgentCard, AgentFormModal, DynamicFieldBuilder
│   │   │   ├── user/                   # User administration table & status columns
│   │   │   ├── ProviderFormModel.tsx   # Provider credentials & status form
│   │   │   └── ProviderTokenLimitModal.tsx # Rolling quota limits modal (supports K/M suffixes & cascading)
│   │   ├── auth/                       # LoginForm, RegisterForm, ResetPasswordForm, OAuthButtons
│   │   ├── common/                     # MetaHead.tsx (dynamic document title & OG tags)
│   │   ├── ui/                         # Button, Input, Modal, DataTable, StatusColumn, GoogleIcon, GithubIcon
│   │   └── user/
│   │       ├── chats/                  # ChatHeader, ChatMessages, ChatMessage, PromptInput, FileAttachment, FilePreviewModal, NavConversations, ShareConversation
│   │       ├── settings/               # Account, ChangePasswordForm, ProfileForm, Usage
│   │       ├── tools/                  # UserToolCard, UserAgentCard, AgentExecutionDialog
│   │       └── SearchModel.tsx         # Model search/switch modal
│   ├── context/                        # ConversationContext & UserContext
│   ├── hooks/
│   │   ├── useActiveProviders.ts       # Shared active providers/models query & filtering
│   │   ├── useAppConfig.ts             # Hydrates public config from GET /config
│   │   ├── useAttachmentUrl.ts         # Protected blob URL fetcher & downloader
│   │   ├── useBackgroundStreamWatcher.ts # Polls active background streams across navigation
│   │   ├── useBreakpoint.ts            # Responsive breakpoint helper
│   │   ├── useConversationStream.ts    # EventSource SSE listener, replay & error recovery
│   │   ├── useDebounce.ts              # Input debounce hook
│   │   ├── useInfinityScroll.ts        # IntersectionObserver pagination hook
│   │   ├── useOutsideClick.ts          # Outside click detector
│   │   └── useRecaptcha.ts             # Google reCAPTCHA v3 loader (auth pages only)
│   ├── layouts/                        # UserLayout, AdminLayout, Footer
│   ├── lib/
│   │   ├── authRedirect.ts             # Safe redirect validation, loop prevention & OAuth redirect storage
│   │   ├── clearSession.ts             # Full client store, query cache & browser storage cleanup
│   │   ├── fetchService.ts             # Fetch wrapper, 401 refresh deduplication, unauthenticated guard & blob/text support
│   │   └── queryClient.ts              # TanStack React Query v5 client
│   ├── page/
│   │   ├── admin/                      # Dashboard, Providers, Tools, User
│   │   ├── auth/                       # Login, SignUp, GoogleCallback, ResetPassword
│   │   └── user/                       # Conversation, SharedConversation, Tools, Privacy
│   ├── routes/                         # AppRoutes.tsx
│   ├── schemas/                        # Zod schemas (agentSchema, providerSchema, toolSchema, authSchema)
│   ├── stores/
│   │   ├── AppStore.ts                 # UI toggles & sidebar state
│   │   ├── StreamStore.ts              # Active stream IDs & per-conversation draft recovery
│   │   └── UserStore.ts                # Auth user, role & access token
│   ├── types/                          # All shared TypeScript interfaces & types
│   │   ├── components.ts               # Component & modal prop interfaces
│   │   ├── conversation.ts             # Attachment, message, chat & conversation types
│   │   ├── fetch.ts                    # FetchOptions & FetchService types
│   │   ├── stream.ts                   # ConversationDraft, StreamStore & ConversationContextType
│   │   ├── type.ts                     # API response, Provider, Agent, Tool, AppConfig types
│   │   └── user.ts                     # User profile types
│   ├── App.tsx                         # Root providers (QueryClient, Router, Toastify)
│   ├── common.ts                       # QUERY_KEYS, OAuth constants, formatNumber, formatFileSize, parseTokenLimitInput, getAttachmentKind, getAttachmentEndpoint, getStaticAssetUrl, getClientLocaleContext
│   ├── index.css                       # Global Tailwind CSS v4 styles
│   └── main.tsx                        # Vite entry point
├── .agents/
│   └── rules/                          # Repository rule files (ask-clarification, no-env, no-git-actions)
├── .env.example                        # Canonical environment template
├── package.json
└── vite.config.ts
```

---

## 3. Streaming & Navigation Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Prompt as PromptInput.tsx
    participant Conv as Conversation.tsx
    participant Store as StreamStore.ts
    participant Hook as useConversationStream.ts
    participant ChatMsg as ChatMessages.tsx
    participant API as Backend API / SSE

    User->>Prompt: Submit prompt & files
    Prompt->>Conv: sendMessage(payload)
    Conv->>Store: saveDraft(convId, draft)
    Conv->>API: POST /conversation/generate-stream (FormData)
    API-->>Conv: HTTP 200 { conversationId, isStreaming: true }
    Conv->>Store: setIsStreaming(convId, true) & clearDraft(convId)
    Hook->>API: EventSource GET /conversation/stream/:id
    loop SSE Events
        API-->>Hook: replay / stream chunks
        Hook-->>ChatMsg: Update streamedText
    end
    API-->>Hook: SSE "end" / "stopped" / "error" (or onerror)
    Hook->>Store: setIsStreaming(convId, false)
    Hook->>ChatMsg: Refetch [QUERY_KEYS.conversationMessages, convId]
    ChatMsg->>ChatMsg: Swap streamedText for saved ChatMessage without scroll jump
```

---

## 4. Architecture & Coding Guidelines

### 4.1 TypeScript, DRY & React Best Practices
- **Centralized Types (`src/types/`)**: Keep all component props, store interfaces, fetch types, and domain models in `src/types/`—never duplicate interfaces across components.
- **Shared Utilities (`src/common.ts`)**: Use `QUERY_KEYS`, `formatFileSize`, `formatNumber`, `parseTokenLimitInput`, `getAttachmentKind`, `getAttachmentEndpoint`, `getStaticAssetUrl`, and `getClientLocaleContext` instead of local duplicates.
- **Shared Provider Query (`useActiveProviders`)**: Use `useActiveProviders()` in components needing active providers/models (`ChatHeader.tsx`, `AgentExecutionDialog.tsx`).
- **React Rules of Hooks & State Safety**:
  - Never place early `return` statements before React hooks (`Conversation.tsx`).
  - Include callback dependencies in `useEffect` (e.g., `onClose` in `Modal.tsx` Escape listener) and clean up listeners on unmount.
  - Never mutate props directly (`ChatMessage.tsx`); pass array query keys (e.g., `[QUERY_KEYS.conversationMessages]`) to `queryClient.setQueriesData`.
  - Avoid deeply nested JSX ternaries; extract focused render helpers (`renderPreviewBody` in `FilePreviewModal.tsx`, `parseSelectOptions` in `AgentFormModal.tsx`).

### 4.2 Error Handling & User-Friendly Messages
- **No Raw Technical Errors**: Never display raw HTTP status codes, backend stack details, or unformatted `Error.message` strings in UI alerts or toasts (`fetchService.ts`, `Conversation.tsx`, `ChatMessages.tsx`, `FilePreviewModal.tsx`). Provide clear, actionable messages.
- **Stream & Download Fallbacks**:
  - `useConversationStream.ts` resets `isStreaming`/`hasStartedStreaming` and refetches messages on `es.onerror` so the UI never stays stuck in a loading state.
  - `useBackgroundStreamWatcher.ts` refetches messages before clearing streaming state on poll errors.
  - `FileAttachment.tsx` and `FilePreviewModal.tsx` surface `toast.error` on download failures instead of failing silently.
  - `Conversation.tsx` handles `generateMutation` and `stopStreamMutation` errors with draft restoration and user-friendly toasts.

### 4.3 Dynamic Config, Attachments, Quotas & Security
- **Dynamic Config (`useAppConfig`)**: Hydrate upload limits, allowed extensions, and agent field rules from `GET /config`; do not hardcode backend limits.
- **Protected Attachments (`useAttachmentUrl`)**: Fetch protected attachments with `Authorization` headers into Blob URLs and revoke on unmount.
- **Provider Token Limits (`ProviderTokenLimitModal.tsx`, `providerSchema.ts`)**:
  - Support human-readable `K`/`M` suffixes (`100K`, `1.5M`) via `parseTokenLimitInput`.
  - Validate `Hourly <= Daily <= Monthly`, `Daily <= Hourly * 24`, and `Monthly <= Daily * 30`.
  - Apply cascading fallback on submit: Monthly cascades to empty Daily & Hourly; Daily cascades to empty Hourly.
- **Security, Redirects & Session Cleanup**:
  - Keep Google reCAPTCHA v3 (`useRecaptcha`) on unauthenticated auth pages and hide `.grecaptcha-badge` inside authenticated layouts.
  - Use `<OAuthButtons>` on `Login.tsx` and `SignUp.tsx`, route `/auth/oauth/callback` to `OAuthCallback.tsx` (`?provider=google|github`), and display OAuth error query params (`OAUTH_ERROR_MESSAGES` in `common.ts`) via `toast.error` on `Login.tsx`.
  - Route all HTTP requests through `fetchService.ts`, which handles 401 token refresh deduplication, injects `x-timezone`/`x-locale` headers, and blocks protected endpoints when `user` and `accessToken` are both empty.
  - Use `authRedirect.ts` for unauthorized and post-login redirects. Reject external URLs and `/auth/*` targets, and fall back to `/new` when a non-admin user has an `/admin/*` redirect target.
  - Call `clearAllClientData()` (`clearSession.ts`) on logout and 401 expiration to cancel in-flight queries, reset `UserStore`/`AppStore`/`StreamStore`, defer `queryClient.clear()`, and wipe `localStorage`, `sessionStorage`, and `CacheStorage`. Avoid `viewTransition: true` on logout navigation so protected observers unmount immediately.
- **Tree-Shaped Model Selector (`ChatHeader.tsx`)**:
  - Render active providers and models as an accessible `role="tree"` menu (`Provider -> Models`) using `useActiveProviders()`, expanding the active model's provider by default without `setState` inside `useEffect`.

---

## 5. Verification Standard

Before concluding any task, verify TypeScript and the production build:

```bash
export PATH="/home/mkk/.nvm/versions/node/$(ls /home/mkk/.nvm/versions/node 2>/dev/null | tail -n 1)/bin:$PATH"
npx tsc --noEmit && npm run build
```
