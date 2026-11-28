# MKK AI Agent - Frontend

A fast, modern AI chat web application built with **React 19**, **Vite**, and **Tailwind CSS**. It connects to the MKK AI Agent backend to give you a real-time conversational experience with OpenAI, Google Gemini, and Groq models.

---

## 🔗 Project Links

- **Frontend (This Repository)**: [https://github.com/mkk-karthi/ai-agent-frontend](https://github.com/mkk-karthi/ai-agent-frontend)
- **Backend Repository**: [https://github.com/mkk-karthi/ai-agent-backend](https://github.com/mkk-karthi/ai-agent-backend)

---

## 📸 Screenshots

### 💬 User Experience

#### 1. Live Chat Conversation & File Processing
![Conversation & File Processing](docs/images/chat-interface.png)

#### 2. Clean New Chat Interface
![New Chat Interface](docs/images/user-new-chat.png)

#### 3. AI Tools & Agents Directory
![AI Tools Directory](docs/images/user-tools.jpg)

#### 4. Agent Execution with Dynamic Inputs
![Agent Execution](docs/images/user-agent-dialog.jpg)

### 📊 Admin Portal

#### 1. Real-Time Analytics Dashboard
![Admin Dashboard](docs/images/dashboard.png)

#### 2. Tools & Agents Management
![Tools & Agents Management](docs/images/admin-tools.png)

#### 3. Dynamic Agent Builder & System Prompt
![Agent Configuration](docs/images/admin-agent-form.jpg)

#### 4. AI Providers & Model Discovery
![AI Providers & Models](docs/images/admin-providers.png)

#### 5. User Directory & Access Control
![Users Management](docs/images/admin-users.png)

---

## ✨ Features at a Glance

- ⚡ **Live Streaming Responses**: Watch AI replies stream word-by-word in real time via Server-Sent Events. Includes background stream recovery and connection watchers across page navigation.
- 🕒 **Timezone & Location Awareness**: Automatically sends local timezone and language headers so AI responses, timestamps, and news are always current.
- 🔍 **Built-in Web Search**: When needed, the AI automatically searches the web to provide up-to-date answers with source links.
- 🤖 **Tree-Shaped Model Switching**: Browse active providers and models in a collapsible `Provider → Models` tree menu in the chat header.
- 🧰 **AI Tools & Specialized Agents**: Browse tools (e.g., "Job Search") and run purpose-built agents (e.g., "Tailor CV", "Interview Coach") with dynamic form inputs (text, dropdowns, document and image uploads up to 5MB), customizable `temperature` and `maxTokens`, and isolated system prompts.
- ✏️ **Non-Destructive Edit & Retry**: Edit any previous prompt in the timeline or regenerate any answer without losing your conversation context. Prior turns are preserved as inactive branches.
- 📎 **File Attachments & Multimodal Previews**: Drag and drop PDF (including scanned PDFs), Word DOCX, Excel spreadsheets (`.xlsx`, `.xls`), text/code files, or images into the chat. Click any attachment to preview it inside an interactive modal.
- ⌨️ **Intuitive Keyboard UX & Dismissal**: Press `Escape` to instantly dismiss dialog modals (with leak-free listener cleanup) or cancel inline conversation renaming in the sidebar.
- ⏳ **Smooth Loading & Input Recovery**: Clean skeleton loaders while conversations load. If a request is interrupted, your prompt text and files are restored automatically so nothing is lost.
- ⚠️ **Error Highlighting & Quick Retry**: Any interrupted or failed message displays a clear alert card with an instant **Retry** button.
- 👍 **Message Feedback**: Thumbs up and thumbs down feedback on assistant turns with optimistic TanStack mutations and toast intimations.
- ⏱️ **Provider Quota Windows**: Percentage progress indicators in user Usage settings intimating consumption across hourly, daily, and monthly rolling limit windows.
- 🎛️ **Admin Provider Limits Management**: Dedicated modal for admins to set multi-window rolling token limits (Hourly, Daily, Monthly) per provider with auto-formatted values (K, M), cascading fallback defaults, and hierarchical validation.
- 🛑 **Live Stream Cancellation & Disconnect Safety**: Click the stop button at any time during active generation, file parsing, or tool calls to halt requests immediately. Partial responses, user prompts, and uploaded attachments are safely preserved.
- ⚓ **Scroll-Preserving Stream Completion**: Zero scroll jumps or visual flickers on stream conclusion. Automatically scrolls to the bottom on initial conversation load, while keeping `streamedText` mounted until TanStack Query's post-stream refetch updates `dataUpdatedAt`.
- 🔗 **Flexible Chat Sharing**:
  - **Restricted (Default)**: Private to you.
  - **Public**: Anyone with the link can view the conversation in read-only mode.
  - **Specific Users**: Only invited email addresses can view.
- 🔑 **Google & GitHub Sign-In, Redirect Recovery & Clean Logout**:
  - Sign in or sign up with Google OAuth2, GitHub OAuth2, or email and password, with user-friendly error alerts if OAuth fails.
  - Unauthorized requests redirect to `/auth/login?redirect=...` and return you to your previous route after sign-in, while blocking `/auth/*` loops and non-admin `/admin/*` access.
  - Logging out cancels in-flight queries, blocks stray protected requests, and clears Zustand stores, TanStack Query cache, `localStorage`, `sessionStorage`, and `CacheStorage`.
  - OAuth accounts can set a password anytime in Settings.
- 🛡️ **Invisible Bot Protection**: Google reCAPTCHA v3 protects login and signup pages in the background without annoying image puzzles.
- 📱 **Responsive Design**: Fast, clean interface with collapsible sidebar navigation, infinite scroll history, and full mobile support.
- 📊 **Admin Tools & Dashboard**: Full administrative portal for creating tools, configuring agents, building dynamic input fields, and monitoring token usage.

---

## 🛠️ Tech Stack

| Tool                        | Purpose            | Why We Use It                                              |
| :-------------------------- | :----------------- | :--------------------------------------------------------- |
| **React 19**                | UI Library         | Fast rendering and modern component architecture           |
| **TypeScript**              | Language           | Type safety that catches bugs before runtime               |
| **Vite 8**                  | Build Tool         | Instant server startup and blazing-fast hot reload         |
| **Tailwind CSS v4**         | Styling            | Modern utility classes for clean, responsive design        |
| **TanStack React Query v5** | Server State       | Caching, background refetching, and smooth infinite scroll |
| **Zustand**                 | Global State       | Lightweight state management for user sessions and UI toggles |
| **Lucide React**            | Icons              | Modern, crisp icons throughout the app                     |
| **React Hook Form + Zod**   | Forms & Validation | Fast forms with instant field validation                   |

---

## 📁 Project Folder Structure

```text
frontend/
├── public/                 # Static public assets (favicon, logos)
├── src/
│   ├── assets/             # Brand logos and illustrations
│   ├── components/         # Reusable UI components
│   │   ├── admin/          # Admin components (dashboard charts, providers, tools & dynamic field builder)
│   │   ├── auth/           # Login, registration, password reset forms & OAuthButtons
│   │   ├── common/         # Shared helpers (MetaHead SEO manager)
│   │   ├── ui/             # Building blocks (Modal, Button, Input, DataTable, StatusColumn)
│   │   └── user/           # User interface
│   │       ├── chats/      # Chat messages, PromptInput, file attachments, and sharing
│   │       ├── tools/      # Tool cards, Agent cards, and Agent execution dialog
│   │       └── settings/   # Account, password change, and usage settings
│   ├── context/            # React context (conversation state and draft input)
│   ├── hooks/              # Custom hooks (useAppConfig, useDebounce, useInfinityScroll, useRecaptcha, useBackgroundStreamWatcher)
│   ├── layouts/            # Page layouts (UserLayout with sidebar, AdminLayout)
│   ├── lib/                # Network services (fetchService, authRedirect, clearSession, queryClient)
│   ├── page/               # Route pages
│   │   ├── admin/          # Dashboard, Providers, Tools, Users
│   │   ├── auth/           # Login, Register, Google Callback, Password Reset
│   │   └── user/           # Conversation, SharedConversation, Tools
│   ├── routes/             # App routing rules and authentication guards
│   ├── schemas/            # Zod validation schemas (agentSchema, toolSchema, auth)
│   ├── stores/             # Zustand stores (UserStore, AppStore, StreamStore)
│   ├── types/              # TypeScript types and interfaces
│   ├── App.tsx             # Root component with providers
│   ├── common.ts           # Shared utilities (locale context, number formatting, asset URLs)
│   ├── index.css           # Global stylesheet and Tailwind setup
│   └── main.tsx            # App entry point
├── .env.example            # Environment variables template
├── package.json            # Project dependencies and npm scripts
└── vite.config.ts          # Vite configuration
```

---

## 🚀 Getting Started

Run the frontend locally with these steps.

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (included with Node.js)

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

> [!NOTE]
> Default settings work out of the box for local development. To enable Google reCAPTCHA v3 bot protection, set `VITE_RECAPTCHA_SITE_KEY`. The frontend fetches upload limits, allowed extensions, and dynamic agent rules from `GET /config`.

> [!CAUTION]
> **Never commit `.env` to GitHub.** Use `.env.example` as your template.

### Step 3: Start the Development Server

```bash
npm run dev
```

Open **`http://localhost:3000`** (or `http://localhost:5173`) in your browser.

### Step 4: Build for Production

```bash
npm run build
```

This compiles TypeScript and outputs the production bundle to `dist/`.

---

## 💡 How Key Features Work

### 1. Real-Time Chat Streaming & Scroll Preservation

1. Type your question or prompt and click **Send**.
2. Your message immediately appears in the chat timeline.
3. The app connects to the backend streaming endpoint using Server-Sent Events (SSE).
4. As the AI generates words, they appear smoothly on your screen in real time.
5. If the AI searches the web, you see a small search badge showing what query it searched.
6. **Seamless Stream Completion**: When the stream ends, `streamedText` stays mounted while TanStack Query refetches the persisted message from the server, preventing container height collapse.
7. **Zero-Jump Scroll Preservation**: Once `dataUpdatedAt` advances with the refetched message, `streamedText` is cleared in the same render as the saved `<ChatMessage>` so `scrollTop` remains untouched. Initial conversation loads still snap to the bottom once on mount.

### 2. AI Tools & Specialized Agents (`/tools`)

1. Open **Tools** from the sidebar to browse available categories.
2. Click **Use Agent** on any agent card (e.g., "Tailor CV").
3. A dialog opens displaying the agent's name, description, model selector, and dynamic input fields.
4. Fill in the required inputs (text, dropdown selection, or file uploads) and click **Start**.
5. You are immediately redirected to a fresh conversation with the agent's customized response streaming live.

### 3. Edit & Retry Messages

- Hover over any previous user message in the conversation timeline to click **Edit**.
- Update your prompt and resend. The branch updates smoothly without losing earlier conversation turns.
- If an AI answer was interrupted or failed, click **Retry** to regenerate the response.

### 4. File Attachments & Preview

- Drag and drop or attach documents (PDF, DOCX, XLSX, XLS, TXT, CSV) and images (PNG, JPG, WEBP) into the input box.
- Attachments appear as clean badges in the input area and in chat messages with responsive ellipsis and tooltips.
- Click any attached file pill to open the **File Preview Modal** to view document text, spreadsheet tables, code syntax, or image previews.
- Press `Escape` anytime to dismiss preview modals or cancel sidebar thread renaming.

### 5. Chat Sharing & Privacy

- Click **Share** in the chat header to control access:
  - **Restricted (Default)**: Completely private to you.
  - **Public**: Generates a link that anyone can open in read-only mode at `/share/:id`.
  - **Specific Users**: Enter email addresses to grant access only to chosen users.

### 6. Google Sign-In & Passwords

- Click **Sign in with Google** on the login page for instant authentication.
- Google accounts do not require a password. If you ever want to set one for standard login, navigate to **Settings > Account** and click **Create Password**.

### 7. Stop Generation & Navigation Resilience

- **Explicit Stop**: Click the red **Stop** button in the prompt bar at any time to immediately abort active streaming across server workers.
- **Navigating Away**: If you switch to another conversation or page during an active stream, the frontend cleanly aborts its local SSE reader and resets UI states. The backend server continues processing in the background and saves the final response safely to the database.
- **File Parsing Abort**: If stopped while processing uploaded files or scanned documents, file parsing halts instantly; your prompt and attachments stay safely preserved in the chat timeline without phantom error messages.
- **Tool / Search Abort**: If stopped during active web searches or AI completions, external calls cancel immediately, and whatever text has already been streamed is preserved in the message timeline.

### 8. Admin Provider Limits & Cascading Quota Hierarchy

- Admins configure rolling token windows (Hourly, Daily, Monthly) in **Admin > Providers > Limits**.
- Input values support readable suffixes (e.g. `100K`, `1.5M`).
- **Validation**: Enforces `Hourly <= Daily <= Monthly`, with maximum caps (`Daily <= Hourly * 24`, `Monthly <= Daily * 30`).
- **Cascading Fallbacks**: Setting a Monthly limit automatically cascades to empty Daily and Hourly fields; setting a Daily limit cascades to an empty Hourly field.

---

## 📄 License

This project is licensed under the MIT License.
