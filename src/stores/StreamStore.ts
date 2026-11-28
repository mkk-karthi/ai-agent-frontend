import { create } from "zustand";
import type { ConversationDraft, StreamStore } from "../types/stream";

export type { ConversationDraft };

const DEFAULT_DRAFT: ConversationDraft = {
  prompt: "",
  files: [],
  existingAttachments: [],
  editId: "",
};

function toggleId(ids: string[], convId: string, active: boolean): string[] | null {
  const exists = ids.includes(convId);
  if (active === exists) return null;
  return active ? [...ids, convId] : ids.filter((id) => id !== convId);
}

export const useStreamStore = create<StreamStore>((set, get) => ({
  activeStreamIds: [],
  streamingStartedIds: [],
  drafts: {},

  isStreaming: (convId) => get().activeStreamIds.includes(convId),

  setIsStreaming: (convId, isStreaming) => {
    set((state) => {
      const next = toggleId(state.activeStreamIds, convId, isStreaming);
      return next ? { activeStreamIds: next } : state;
    });
  },

  hasStartedStreaming: (convId) => get().streamingStartedIds.includes(convId),

  setHasStartedStreaming: (convId, started) => {
    set((state) => {
      const next = toggleId(state.streamingStartedIds, convId, started);
      return next ? { streamingStartedIds: next } : state;
    });
  },

  clearStream: (convId) => {
    set((state) => ({
      activeStreamIds: state.activeStreamIds.filter((id) => id !== convId),
      streamingStartedIds: state.streamingStartedIds.filter((id) => id !== convId),
    }));
  },

  syncActiveStreams: (activeIds) => {
    set({
      activeStreamIds: Array.from(new Set(activeIds)),
    });
  },

  getDraft: (convId) => get().drafts[convId] ?? DEFAULT_DRAFT,

  saveDraft: (convId, draftUpdate) => {
    set((state) => {
      const prev = state.drafts[convId] ?? DEFAULT_DRAFT;
      return {
        drafts: {
          ...state.drafts,
          [convId]: {
            ...prev,
            ...draftUpdate,
          },
        },
      };
    });
  },

  clearDraft: (convId) => {
    set((state) => {
      if (!state.drafts[convId]) return state;
      const { [convId]: _, ...rest } = state.drafts;
      return { drafts: rest };
    });
  },
}));
