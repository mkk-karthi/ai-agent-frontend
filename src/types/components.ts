import type { ReactNode } from "react";
import type { Agent, Provider, Tool } from "./type";
import type { AttachmentType, ChatMessageType } from "./conversation";
import type { ConversationDraft } from "./stream";

export interface ProviderWithModels {
  id: number | string;
  name: string;
  status?: string;
  models: { id: number | string; modelName: string; status: string }[];
}

export interface ChatMessagesType {
  data: Array<ChatMessageType>;
  nextToken: string | null;
}

export interface ChatMessagesProps {
  chatId: string;
  regenerateContent?: (v: string) => void;
  isLoading?: boolean;
  isShared?: boolean;
}

export interface ChatMessagesRef {
  scrollToBottom: () => void;
}

export interface PromptInputRef {
  setPrompt: (v: string) => void;
  restoreState: (state: Partial<ConversationDraft>) => void;
  clear: () => void;
}

export interface PromptInputProps {
  conversationId?: string;
  className?: string;
  isLoading: boolean;
  onStop: () => void;
  sendMessage: (data: {
    id: string;
    prompt: string;
    rawPrompt?: string;
    files?: File[];
    attachmentIds?: string[];
    existingAttachments?: AttachmentType[];
  }) => void;
}

export interface FileAttachmentProps {
  attachment: AttachmentType;
  isShared?: boolean;
  onPreview?: (attachment: AttachmentType) => void;
}

export interface FilePreviewModalProps {
  attachment: AttachmentType | null;
  isOpen: boolean;
  onClose: () => void;
  isShared?: boolean;
}

export interface AgentExecutionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  agent: Agent | null;
}

export interface ProviderTokenLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    maxHourlyTokens?: number | null;
    maxDailyTokens?: number | null;
    maxMonthlyTokens?: number | null;
  }) => void;
  isLoading: boolean;
  provider?: Provider | null;
}

export interface AgentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => void;
  isLoading: boolean;
  agent?: Agent | null;
  tools: Tool[];
  selectedToolId?: number;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  className?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export interface StatusColumnProps {
  status: "ACTIVE" | "INACTIVE";
  id: string | number;
  queryKey: string;
  apiUrl: string;
}

export type ChatMessageItemProps = {
  item: ChatMessageType;
  onRetry: (id: string, modelId: string) => void;
};
