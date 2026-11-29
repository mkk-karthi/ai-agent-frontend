# MKK AI Agent - Frontend

A fast, modern AI chat web application built with **React 19**, **Vite 8**, **TypeScript**, and **Tailwind CSS v4**. It connects to the **MKK AI Agent Backend** to deliver real-time SSE streaming conversations across OpenAI, Google Gemini, and Groq models, multimodal file previews, dynamic AI Tools/Agents, and an Admin Portal.

---

## 🔗 Project Links & Documentation

- **Frontend (This Repository)**: [https://github.com/mkk-karthi/ai-agent-frontend](https://github.com/mkk-karthi/ai-agent-frontend)
- **Backend Repository**: [https://github.com/mkk-karthi/ai-agent-backend](https://github.com/mkk-karthi/ai-agent-backend)

### 📚 Technical Documentation (Diátaxis)

| Quadrant | Document | Purpose |
| --- | --- | --- |
| **Tutorial** | [Day-1 Developer Onboarding](docs/tutorials/day-1-onboarding.md) | Step-by-step local setup, Vite proxy to backend `:8000`, and workflow verification |
| **Explanation** | [Architecture & Mental Models](docs/explanation/architecture-and-mental-models.md) | State split (Zustand vs. TanStack Query), single-flight `401` refresh, SSE lifecycle, & Mermaid diagrams |
| **Reference** | [Modules, State & Routing Reference](docs/reference/modules-and-state.md) | Repository layout, module dependencies, route guards, stores, hooks, and env vars |
| **How-To** | [Common Developer Tasks](docs/how-to/common-dev-tasks.md) | Adding protected/admin routes, using `fetchService`, and extending dynamic agent fields |
| **History** | [CHANGELOG.md](CHANGELOG.md) | Full release/commit history derived from git |

---

## 📸 Screenshots

### 💬 User Experience

| Live Chat & File Processing | Clean New Chat Interface |
| --- | --- |
| ![Conversation & File Processing](docs/images/chat-interface.png) | ![New Chat Interface](docs/images/user-new-chat.png) |

| AI Tools & Agents Directory | Agent Execution with Dynamic Inputs |
| --- | --- |
| ![AI Tools Directory](docs/images/user-tools.jpg) | ![Agent Execution](docs/images/user-agent-dialog.jpg) |

### 📊 Admin Portal

| Real-Time Analytics Dashboard | Tools & Agents Management |
| --- | --- |
| ![Admin Dashboard](docs/images/dashboard.png) | ![Tools & Agents Management](docs/images/admin-tools.png) |

| Dynamic Agent Builder | AI Providers & Model Discovery | User Directory & Access Control |
| --- | --- | --- |
| ![Agent Configuration](docs/images/admin-agent-form.jpg) | ![AI Providers & Models](docs/images/admin-providers.png) | ![Users Management](docs/images/admin-users.png) |

---

## ✨ Features at a Glance

- ⚡ **Resilient SSE Streaming & Background Watcher**: Word-by-word streaming (`useConversationStream`), background stream polling (`useBackgroundStreamWatcher`), and scroll-preserving completion.
- 🤖 **Tree-Shaped Model Switching**: Browse active providers and models in a collapsible `Provider → Models` tree menu (`ChatHeader`).
- 🧰 **AI Tools & Dynamic Agents**: Launch specialized agents (`AgentExecutionDialog`) with dynamic form fields (`SMALL_TEXT`, `LONG_TEXT`, `DOCUMENT`, `IMAGE`, `FILE`, `SELECT`).
- ✏️ **Non-Destructive Edit, Retry & Draft Recovery**: Edit or retry any turn without losing history; interrupted inputs and files are restored automatically.
- 📎 **Multimodal File Attachments & Previews**: Preview images, PDFs, and text/code inside `FilePreviewModal` with authenticated blob URLs and direct downloads.
- 🔐 **Auth, Google/GitHub OAuth2 & reCAPTCHA v3**: Unified `OAuthCallback`, single-flight `401` refresh in `fetchService`, and full session cleanup via `clearAllClientData()`.
- 📊 **Admin Portal**: Chart.js usage analytics (`TokenUsage`, `ModelUsage`, `ProviderUsage`), provider/model sync, rolling quota management (`ProviderTokenLimitModal`), tools/agents builder, and user management.

---

## 🛠️ Tech Stack

- **Core**: React 19, Vite 8, TypeScript 6 (`~6.0.2`), Tailwind CSS v4 (`@tailwindcss/typography`)
- **Routing & State**: React Router v7 (`MiddlewareFunction` guards), `@tanstack/react-query` v5, Zustand v5
- **Forms, Tables & Charts**: `react-hook-form`, `zod`, `@tanstack/react-table`, `@tanstack/markdown`, `chart.js` / `react-chartjs-2`
- **UI & Icons**: `lucide-react`, `react-toastify`

---

## 🚀 Quick Start

> Make sure the [Backend Repository](https://github.com/mkk-karthi/ai-agent-backend) is running on `http://localhost:8000` first. See [Day-1 Developer Onboarding](docs/tutorials/day-1-onboarding.md) for full details.

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 📄 License

This project is licensed under the MIT License.
