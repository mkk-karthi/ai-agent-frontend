import { createContext, useState, type ReactNode } from "react";
import type { ChatMessageType } from "../types/conversation";
import type { ConversationContextType } from "../types/stream";

export const ConversationContext = createContext<ConversationContextType>({
  isEdit: false,
  editData: null,
  selectedModelId: "",
  setEdit: () => {},
  setEditData: () => {},
  setModelId: () => {},
});

// Create a Provider component
export function ConversationProvider({ children }: { children: ReactNode }) {
  const [isEdit, setEdit] = useState(false);
  const [editData, setEditData] = useState<ChatMessageType | null>(null);
  const [selectedModelId, setModelId] = useState("");

  return (
    <ConversationContext.Provider
      value={{
        isEdit,
        editData,
        selectedModelId,
        setEditData,
        setEdit,
        setModelId,
      }}
    >
      {children}
    </ConversationContext.Provider>
  );
}
