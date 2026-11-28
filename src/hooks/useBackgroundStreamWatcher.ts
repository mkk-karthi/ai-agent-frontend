import { useEffect, useRef } from "react";
import { useStreamStore } from "../stores/StreamStore";
import { fetchService } from "../lib/fetchService";
import { useParams } from "react-router-dom";
import { queryClient } from "../lib/queryClient";
import { QUERY_KEYS } from "../common";

/**
 * Monitors background streaming conversations and synchronizes their status
 * with Redis Pub/Sub backend state. Runs zero timers when no conversations are streaming.
 */
export function useBackgroundStreamWatcher() {
  const activeStreamIds = useStreamStore((s) => s.activeStreamIds);
  const syncActiveStreams = useStreamStore((state) => state.syncActiveStreams);
  const setIsStreaming = useStreamStore((state) => state.setIsStreaming);

  const { id: currentRouteId } = useParams<{ id?: string }>();
  const activeIdsRef = useRef(activeStreamIds);
  activeIdsRef.current = activeStreamIds;
  const currentRouteIdRef = useRef(currentRouteId);
  currentRouteIdRef.current = currentRouteId;

  // On mount, sync any active streaming conversations from the backend
  useEffect(() => {
    let isCancelled = false;
    fetchService
      .get<{ activeConversationIds: string[] }>("/conversation/active-streams")
      .then((res) => {
        if (!isCancelled && res.success && res.data?.activeConversationIds) {
          syncActiveStreams(res.data.activeConversationIds);
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, []);

  // Poll only while background conversations are actively streaming
  useEffect(() => {
    if (activeStreamIds.length === 0) return;

    const interval = setInterval(async () => {
      // Check streams that are running in the background (not the active visible conversation)
      const backgroundIds = activeIdsRef.current.filter(
        (id) => id && id !== currentRouteIdRef.current,
      );
      if (backgroundIds.length === 0) return;

      for (const convId of backgroundIds) {
        try {
          const res = await fetchService.get<{ isStreaming: boolean; status: string }>(
            `/conversation/stream/${convId}/status`,
          );
          if (res.success && res.data) {
            if (!res.data.isStreaming) {
              queryClient.refetchQueries({ queryKey: [QUERY_KEYS.conversationMessages, convId] });
              setIsStreaming(convId, false);
            }
          }
        } catch {
          queryClient.refetchQueries({ queryKey: [QUERY_KEYS.conversationMessages, convId] });
          setIsStreaming(convId, false);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeStreamIds.length]);
}
