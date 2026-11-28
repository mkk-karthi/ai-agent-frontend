import { useEffect, useState } from "react";
import { useUserStore } from "../stores/UserStore";
import { useStreamStore } from "../stores/StreamStore";
import { queryClient } from "../lib/queryClient";
import { fetchService } from "../lib/fetchService";
import { QUERY_KEYS } from "../common";
import { toast } from "react-toastify";

/**
 * Custom hook to handle SSE live streaming directly within the chat message viewport.
 * Connects when stream is active or returning to an ongoing background stream.
 * Automatically handles text replay, real-time chunk appending, error handling, and cleanup.
 */
export function useConversationStream(chatId: string, isStreaming: boolean) {
  const [streamedText, setStreamedText] = useState("");
  const getIsStreaming = useStreamStore((state) => state.isStreaming);
  const setIsStreaming = useStreamStore((state) => state.setIsStreaming);
  const setHasStartedStreaming = useStreamStore((state) => state.setHasStartedStreaming);

  // One-time background stream discovery on conversation mount or switch
  useEffect(() => {
    if (!chatId || chatId === "new") return;

    let isCancelled = false;
    if (!getIsStreaming(chatId)) {
      fetchService
        .get<{ isStreaming: boolean; status: string }>(`/conversation/stream/${chatId}/status`)
        .then((res) => {
          if (!isCancelled && res.success && res.data?.isStreaming) {
            setIsStreaming(chatId, true);
          }
        })
        .catch(() => {
          // Silently ignore status probe errors on mount; user can still send or retry
        });
    }

    return () => {
      isCancelled = true;
    };
  }, [chatId]);

  // Active SSE streaming lifecycle - connects when isStreaming becomes true
  useEffect(() => {
    if (!chatId || chatId === "new" || !isStreaming) {
      return;
    }

    let isCancelled = false;
    const { accessToken } = useUserStore.getState();
    const tokenParam = accessToken ? `?token=${encodeURIComponent(accessToken)}` : "";
    const es = new EventSource(`/api/conversation/stream/${chatId}${tokenParam}`);

    const finishStream = () => {
      es.close();
      setIsStreaming(chatId, false);
      setHasStartedStreaming(chatId, false);
      queryClient.refetchQueries({ queryKey: [QUERY_KEYS.conversationMessages, chatId] });
    };

    es.onmessage = (event) => {
      if (isCancelled) return;
      try {
        const data = JSON.parse(event.data);
        if (data.type === "ping") return;

        if (data.type === "replay") {
          if (data.text) {
            setHasStartedStreaming(chatId, true);
          }
          setStreamedText(data.text);
        } else if (data.type === "stream") {
          if (data.text) {
            useStreamStore.getState().clearDraft(chatId);
          }
          setStreamedText((prev) => prev + data.text);
        } else if (data.type === "end" || data.type === "stopped" || data.type === "error") {
          if (data.type === "end") {
            useStreamStore.getState().clearDraft(chatId);
          }
          finishStream();

          if (data.type === "error") {
            let errorMessage = "Unable to complete the response. Please try again.";
            try {
              const errObj = JSON.parse(data.text);
              if (errObj?.message && typeof errObj.message === "string") {
                errorMessage = errObj.message;
              }
            } catch {
              // Keep user-friendly fallback for non-JSON error payloads
            }
            toast.error(errorMessage);
          }
        }
      } catch {
        // Ignore malformed SSE frames
      }
    };

    es.onerror = () => {
      if (!isCancelled) {
        finishStream();
      }
    };

    return () => {
      isCancelled = true;
      es.close();
    };
  }, [chatId, isStreaming]);

  return { streamedText, setStreamedText };
}
