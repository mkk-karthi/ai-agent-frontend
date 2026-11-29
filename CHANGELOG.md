# Changelog

All notable changes to the **MKK AI Agent Frontend** (`ai-agent-frontend`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), generated from the repository's git history.

## [Unreleased]

### Added
- **GitHub OAuth2 UI & Unified Callback** (`aee9d14`, 2026-11-28):
  - Added `src/components/auth/OAuthButtons.tsx` and `src/components/ui/GithubIcon.tsx`.
  - Unified `GoogleCallback.tsx` into `src/page/auth/OAuthCallback.tsx` (`/auth/oauth/callback`) supporting both Google and GitHub.
  - Added `?error=` query-param toast error handling in `src/page/auth/Login.tsx`.
- **Auth Redirect & Full Session Cleanup** (`a18db8b`, 2026-11-28):
  - Added `src/lib/authRedirect.ts` and `src/lib/clearSession.ts` (`clearAllClientData`) for safe 401/logout state cleanup across Zustand and TanStack Query.
  - Added tree-shaped `Provider → Models` selector in `src/components/user/chats/ChatHeader.tsx`.
- **Redis SSE Streaming, Scroll Preservation & Provider Limits** (`be90ccf`, 2026-11-28):
  - Added `src/stores/StreamStore.ts`, `src/hooks/useConversationStream.ts`, and `src/hooks/useBackgroundStreamWatcher.ts` for resilient SSE streaming and background stream recovery.
  - Added `src/hooks/useActiveProviders.ts`, `src/components/admin/ProviderTokenLimitModal.tsx` (hourly/daily/monthly limits), and message `HELPFUL`/`UNHELPFUL` feedback.
  - Added `Escape` key dismissal for modals and inline sidebar conversation renaming, plus scroll-preserving stream completion.
- **AI Tools, Dynamic Agents & Runtime Config** (`be95f2d`, 2026-11-07):
  - Added user (`src/page/user/Tools.tsx`, `UserToolCard`, `UserAgentCard`, `AgentExecutionDialog`) and admin (`src/page/admin/Tools.tsx`, `ToolFormModal`, `AgentFormModal`, `DynamicFieldBuilder`) interfaces.
  - Added `src/hooks/useAppConfig.ts` (`GET /api/config`) and `src/schemas/toolSchema.ts` / `agentSchema.ts`.
  - Reorganized admin dashboard widgets under `src/components/admin/dashboard/` and added 7 screenshots to `docs/images/`.
- **File Attachments, Preview Modal & Stream Optimizations** (`d84a519`, 2026-11-05):
  - Added `FileAttachment.tsx`, `FilePreviewModal.tsx` (image/PDF/text preview & download), `ChatSkeleton.tsx`, and `useAttachmentUrl.ts`.
  - Added edit/retry draft recovery and scroll-to-bottom floating button.
- **Conversation Sharing** (`303d716`, 2026-10-29):
  - Added `ShareConversation.tsx`, `SharedConversation.tsx` (`/share/:id`), and `src/schemas/conversationSchema.ts`.
- **reCAPTCHA v3, Google OAuth2 & Page Meta** (`9f10804`, 2026-10-29):
  - Added `src/hooks/useRecaptcha.ts`, `GoogleCallback.tsx`, and `src/components/common/MetaHead.tsx`; renamed `Home.tsx` to `Conversation.tsx`.
- **Admin Dashboard Analytics & Provider Management** (`235613a`, 2026-10-10):
  - Added Chart.js dashboard widgets (`TokenUsage`, `ModelUsage`, `ProviderUsage`), `Providers.tsx`, `ProviderFormModel.tsx`, and user `Usage.tsx`.
- **Initial Project Bootstrap** (`f5b8f11`, `693ebc5`, 2026-09-28 – 2026-10-05):
  - Initialized React 19 + Vite + Tailwind CSS v4 + React Router v7 + TanStack Query + Zustand app with auth pages, chat UI, Markdown rendering, and admin portal.

### Changed
- Aligned user sidebar and header layout with admin layout (`339b362`, 2026-10-29).
- Updated `README.md` with initial UI screenshots (`ffc9fa0`, 2026-10-12).
- Moved `fetchService.ts` from `src/services/` to `src/lib/` and added `src/lib/queryClient.ts` (`7126764`, 2026-10-11).
