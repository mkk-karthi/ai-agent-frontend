import type { AttachmentType, ChatMessageType } from "./conversation";

export interface ConversationDraft {
  prompt: string;
  files: File[];
  existingAttachments: AttachmentType[];
  editId: string;
}

export interface StreamStore {
  activeStreamIds: string[];
  streamingStartedIds: string[];
  drafts: Record<string, ConversationDraft>;

  isStreaming: (convId: string) => boolean;
  setIsStreaming: (convId: string, isStreaming: boolean) => void;
  clearStream: (convId: string) => void;

  syncActiveStreams: (activeIds: string[]) => void;

  getDraft: (convId: string) => ConversationDraft;
  saveDraft: (convId: string, draft: Partial<ConversationDraft>) => void;
  clearDraft: (convId: string) => void;

  hasStartedStreaming: (convId: string) => boolean;
  setHasStartedStreaming: (convId: string, started: boolean) => void;
}

export interface ConversationContextType {
  isEdit: boolean;
  editData: ChatMessageType | null;
  selectedModelId: string;
  setEditData: (v: ChatMessageType | null) => void;
  setEdit: (v: boolean) => void;
  setModelId: (v: string) => void;
}
