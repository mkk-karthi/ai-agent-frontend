# Architecture & Mental Models (Frontend)

This document explains the **mental models** and **"why" behind key frontend architectural decisions**, including **Dynamic Agent Execution**, **SSE Streaming**, **Draft Recovery**, and **Error Handling**. For the backend counterpart, see [Backend Architecture & Mental Models](../../../backend/docs/explanation/architecture-and-mental-models.md).

---

## 1. High-Level Mental Model

The frontend cleanly separates **four concerns**:

1. **Server State (`@tanstack/react-query`)**: Conversations, paginated messages (`useInfiniteQuery`), providers, tools, agents, runtime config (`useAppConfig`), and admin analytics.
2. **Persisted Client State (`Zustand` + `localStorage`)**: Only identity/auth (`useUserStore` → `"user"`) and UI layout preferences (`useAppStore` → `"mkk_agent"`).
3. **Ephemeral Streaming & Draft State (`useStreamStore` + `ConversationContext`)**: Tracks `activeStreamIds`, `streamingStartedIds`, and per-conversation input drafts so switching chats, aborting early, or refreshing mid-stream never loses context.
4. **Network & Auth Boundary (`src/lib/fetchService.ts`)**: A single fetch wrapper that prefixes `/api`, injects `Authorization`, `x-timezone`, and `x-locale`, and performs **single-flight `401` token refresh**.

---

## 2. Key Architectural Decisions ("The Why")

### Why Separate `useStreamStore`, `useConversationStream`, and `useBackgroundStreamWatcher`?
SSE streams live in Redis on the backend and can outlast a user's stay on a single route (`/:id`).
- **`useConversationStream(chatId)`** probes `GET /conversation/stream/${chatId}/status` on mount (when not already streaming) and opens an `EventSource` (`/api/conversation/stream/${chatId}?token=...`) when `isStreaming` is `true`, handling `ping`, `replay`, `stream`, `end`, `stopped`, and `error` frames.
- **`useBackgroundStreamWatcher()`** is mounted once in `Layout.tsx`. On mount it syncs `/conversation/active-streams` and polls `/conversation/stream/${convId}/status` every 3s *only* for background `activeStreamIds` not matching the active route.
- **Scroll-Preserving Completion (`ChatMessages.tsx`)**: Instead of clearing `streamedText` the instant `end` arrives (which would flash an empty gap before React Query refetches), `useLayoutEffect` clears `streamedText` only after `dataUpdatedAt` confirms the persisted assistant message is in the query cache.

### Why Single-Flight Token Refresh in `fetchService.ts`?
When multiple React Query hooks fire concurrently with an expired access JWT, `fetchService.ts` shares a module-level `refreshPromise` so only **one** `POST /api/auth/token` runs; all concurrent `401` callers await the same promise and retry cleanly, or call `clearAllClientData()` if refresh fails.

### Why React Router v7 `MiddlewareFunction` Guards?
`src/routes/AppRoutes.tsx` uses `createBrowserRouter` middleware (`authMiddleware`, `authAdminMiddleware`, `authRedirectMiddleware`) so route protection runs *before* page components mount—eliminating auth flicker and preserving `?redirect=` return URLs. `/auth/oauth/callback` sits outside `authRedirectMiddleware` so OAuth callbacks always execute cleanly.

### Why Fetch Upload & Agent Limits from `GET /api/config`?
`useAppConfig.ts` fetches `GET /api/config` from the backend's `appConfig` so file size limits (`5 MB`), allowed MIME types/extensions, and `maxDynamicFields` (`5`) always stay in sync across repos.

---

## 3. End-to-End Flows & Error Handling

### A. Dynamic Agent Execution Flow (`AgentExecutionDialog` → `Conversation` → Backend)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Dialog as AgentExecutionDialog.tsx
    participant Chat as Conversation.tsx (/:id)
    participant BE as Backend (/api/conversation/*)

    User->>Dialog: Open agent -> GET /api/agent/:id
    User->>Dialog: Fill dynamic fields & select files -> Submit
    Dialog->>Dialog: Validate required fields, SELECT options & file size/ext
    Dialog->>BE: POST /api/conversation/create (JSON: modelId, prompt, agentId, agentSubmittedDetails)
    BE-->>Dialog: { id: convId, name }
    Dialog->>Chat: navigate("/:convId", { state: { autoStream: { prompt, modelId, files } } })
    Chat->>Chat: Save draft + set handledAutoStreamRef & clear route state
    Chat->>BE: POST /api/conversation/generate-stream (FormData with files[])
    BE-->>Chat: { conversationId, isStreaming: true } (Agent systemPrompt injected)
    Chat->>BE: Open EventSource (/api/conversation/stream/:id)
```

1. **Validation & Creation (`AgentExecutionDialog.tsx`)**: Validates `selectedModelId`, required fields, `SELECT` option membership, and file size/extensions against `useAppConfig()`. Sends **JSON** (filenames in `agentSubmittedDetails`, not binary files) to `POST /conversation/create`.
2. **Auto-Stream Handoff (`Conversation.tsx`)**: Navigates to `/${convId}` with `location.state.autoStream` (`{ prompt, modelId, files }`), saves a draft, fires `POST /conversation/generate-stream` as `FormData` (with the actual `File[]`), and clears `location.state`. On the backend, `prepareStreamChat` injects the agent's `systemPrompt`, `temperature`, and `maxTokens` into `AiService`.

### B. Streaming, Draft Recovery & Error Handling (`useConversationStream`, `Conversation`, `ChatMessage`)

```mermaid
flowchart TD
    Submit["Conversation.tsx: saveDraft() -> POST /generate-stream"] --> SSE["useConversationStream: EventSource"]
    SSE -- "stream / replay" --> ClearDraft["clearDraft() & render @tanstack/markdown"]
    SSE -- "end" --> Refetch["Invalidate conversationMessages -> useLayoutEffect clears buffer"]
    SSE -- "error" --> Toast["Parse JSON { message } -> toast.error + refetch"]

    Abort["User clicks Stop (handleStopStream)"] --> AbortHTTP["Abort in-flight HTTP controllers"]
    AbortHTTP --> Started{"hasStartedStreaming?"}
    Started -- No --> Restore["promptRef.restoreState(draft) (restores text + files)"]
    Started -- Yes --> StopAPI["POST /conversation/stop-stream -> refetch"]

    ErrMsg["Persisted message with isError: true"] --> Alert["ChatMessage: red 'Generation failed' card + Retry button"]
    Alert --> Retry["regenerateContent(id) -> POST /conversation/retry-stream"]
```

- **Draft Recovery**: If `conversationMutation` or `generateMutation` fails (excluding `AbortError`), or if the user stops before any token arrives (`!hasStartedStreaming`), `Conversation.tsx` restores `prompt`, `selectedFiles`, `existingAttachments`, and `editId` into `PromptInput` via `promptRef.current?.restoreState(draft)`.
- **Error Messages (`ChatMessage.tsx`)**: Messages with `isError: true` render a red `"Generation failed"` alert card with the error text, hide `HELPFUL`/`UNHELPFUL` feedback buttons, and show a **Retry** button (`POST /conversation/retry-stream`).

### C. Single-Flight `401` Refresh & Session Cleanup

```mermaid
sequenceDiagram
    autonumber
    participant UI as React Query Hooks
    participant FS as fetchService.ts
    participant BE as Backend (/api/auth/token)
    participant Store as UserStore / QueryClient

    UI->>FS: Concurrent API calls (expired accessToken)
    FS->>BE: Requests with Bearer token
    BE-->>FS: 401 Unauthorized
    FS->>FS: Acquire shared refreshPromise (single-flight)
    FS->>BE: POST /api/auth/token (HttpOnly refresh-token cookie)
    alt Refresh succeeds
        BE-->>FS: New accessToken
        FS->>Store: Update useUserStore accessToken
        FS->>BE: Replay all queued requests
    else Refresh fails
        BE-->>FS: 401 / Error
        FS->>Store: clearAllClientData() (Zustand + QueryClient)
        FS->>UI: Redirect /auth/login?redirect=...
    end
```
