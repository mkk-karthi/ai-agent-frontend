import ChatHeader from "../../components/user/chats/ChatHeader";
import { useCallback, useContext, useEffect, useRef } from "react";
import PromptInput from "../../components/user/chats/PromptInput";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ChatMessages from "../../components/user/chats/ChatMessages";
import ChatSkeleton from "../../components/user/chats/ChatSkeleton";
import { useUserStore } from "../../stores/UserStore";
import { fetchService } from "../../lib/fetchService";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ConversationContext } from "../../context/conversationContext";
import { toast } from "react-toastify";
import { AlertCircle, Loader, SquarePen } from "lucide-react";
import { queryClient } from "../../lib/queryClient";
import type { AttachmentType, ConversationType } from "../../types/conversation";
import MetaHead from "../../components/common/MetaHead";
import { getClientLocaleContext, QUERY_KEYS } from "../../common";
import { useStreamStore } from "../../stores/StreamStore";
import type { ChatMessagesRef, PromptInputRef } from "../../types/components";

function isAbortLikeError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: string; message?: string };
  return err.name === "AbortError" || Boolean(err.message?.toLowerCase().includes("aborted"));
}

export default function Conversation(): React.ReactElement {
  const { id: routeConvId } = useParams<{ id: string }>();
  const convId = routeConvId ?? "";
  const isNew = convId === "new";

  // Active streaming flag per conversation window via StreamStore
  const isStreaming = useStreamStore((s) => (convId ? s.isStreaming(convId) : false));
  const setIsStreaming = useStreamStore((state) => state.setIsStreaming);
  const setHasStartedStreaming = useStreamStore((state) => state.setHasStartedStreaming);
  const saveDraft = useStreamStore((state) => state.saveDraft);
  const getDraft = useStreamStore((state) => state.getDraft);
  const clearDraft = useStreamStore((state) => state.clearDraft);

  const promptRef = useRef<PromptInputRef>(null);
  const chatMessagesRef = useRef<ChatMessagesRef>(null);
  const handledAutoStreamRef = useRef<string | null>(null);

  const conversationAbortControllerRef = useRef<AbortController | null>(null);
  const streamAbortControllerRef = useRef<AbortController | null>(null);

  const {
    selectedModelId: contextModelId,
    setModelId,
    setEditData,
  } = useContext(ConversationContext);

  // Clear any unsubmitted edit state when switching conversations or unmounting
  useEffect(() => {
    return () => {
      setEditData(null);
    };
  }, [convId, setEditData]);

  const { user } = useUserStore.getState();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    data: conversationData,
    isLoading: isConversationLoading,
    isError: isConversationError,
  } = useQuery({
    queryKey: ["conversation", convId],
    queryFn: async (): Promise<ConversationType> => {
      const res = await fetchService.get<ConversationType>(`/conversation/${convId}`);
      if (res.code !== 200 || !res.data) {
        throw new Error(res.message || "Conversation not found");
      }
      return res.data;
    },
    enabled: !isNew && Boolean(convId),
    retry: false,
  });

  const conversationMutation = useMutation({
    mutationFn: async (data: {
      id: string;
      prompt: string;
      files?: File[];
      attachmentIds?: string[];
    }) => {
      const { timezone, locale } = getClientLocaleContext();
      const abortController = new AbortController();
      conversationAbortControllerRef.current = abortController;

      try {
        const response = await fetchService.post<{ id: string; name: string }>(
          "/conversation/create",
          {
            modelId: Number(contextModelId),
            prompt: data.prompt,
            timezone,
            locale,
          },
          undefined,
          abortController.signal,
        );

        if (abortController.signal.aborted) {
          return;
        }

        if (!response.success || !response.data) {
          toast.error(response.message || "Failed to create conversation");
        } else {
          const newConversation = response.data;

          const draft = getDraft("new");
          saveDraft(newConversation.id, draft);
          clearDraft("new");

          queryClient.setQueryData(["conversation", newConversation.id], newConversation);

          generateMutation.mutate({
            prompt: data.prompt,
            editId: data.id,
            files: data.files,
            attachmentIds: data.attachmentIds,
            targetConversationId: newConversation.id,
          });
        }
      } finally {
        if (conversationAbortControllerRef.current === abortController) {
          conversationAbortControllerRef.current = null;
        }
      }
    },
    onError: (error: unknown) => {
      const draft = getDraft(convId || "new");
      promptRef.current?.restoreState(draft);
      if (isAbortLikeError(error)) return;
      toast.error("Unable to start conversation. Please try again.");
    },
  });

  const generateMutation = useMutation({
    mutationFn: async ({
      prompt,
      editId,
      files,
      attachmentIds,
      selectedModelId,
      targetConversationId,
    }: {
      prompt: string;
      editId?: string;
      files?: File[];
      attachmentIds?: string[];
      selectedModelId?: string;
      targetConversationId?: string;
    }) => {
      const activeConversationId = targetConversationId || convId;

      const abortController = new AbortController();
      streamAbortControllerRef.current = abortController;

      // Start stream generation in background on server
      const formData = new FormData();
      formData.append("prompt", prompt);
      formData.append("modelId", selectedModelId ?? contextModelId ?? "");
      formData.append("conversationId", activeConversationId);
      if (editId) formData.append("id", editId);

      const { timezone, locale } = getClientLocaleContext();
      if (timezone) formData.append("timezone", timezone);
      if (locale) formData.append("locale", locale);

      if (attachmentIds && attachmentIds.length > 0) {
        attachmentIds.forEach((attId) => {
          formData.append("attachmentIds", attId);
        });
      }
      if (files && files.length > 0) {
        files.forEach((file) => {
          formData.append("files", file);
        });
      }

      try {
        const response = await fetchService.post<{ conversationId: string; isStreaming: boolean }>(
          "/conversation/generate-stream",
          formData,
          undefined,
          abortController.signal,
        );

        if (abortController.signal.aborted) {
          return;
        }

        if (response.success) {
          if (isNew) {
            navigate(`/${activeConversationId}`, { replace: true });
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.conversations] });
          }
          clearDraft(activeConversationId);

          // Immediately mark conversation as streaming so SSE watcher and ChatMessages connect to the stream
          setIsStreaming(activeConversationId, true);
          setHasStartedStreaming(activeConversationId, true);
          // Immediately invalidate and refetch so the newly saved user message and attachments appear
          queryClient.refetchQueries({
            queryKey: [QUERY_KEYS.conversationMessages, activeConversationId],
          });
          chatMessagesRef.current?.scrollToBottom();
        } else {
          setIsStreaming(activeConversationId, false);
          setHasStartedStreaming(activeConversationId, false);
          const draft = getDraft(activeConversationId);
          promptRef.current?.restoreState(draft);
          toast.error((response as any).message || "Unable to send message. Please try again.");
        }
      } finally {
        if (streamAbortControllerRef.current === abortController) {
          streamAbortControllerRef.current = null;
        }
      }
    },
    onError: (error: unknown) => {
      if (isAbortLikeError(error)) return;
      setIsStreaming(convId, false);
      setHasStartedStreaming(convId, false);
      const draft = getDraft(convId);
      promptRef.current?.restoreState(draft);
      toast.error("Unable to send message. Please try again.");
    },
  });

  const retryMutation = useMutation({
    mutationFn: async ({ editId }: { editId?: string }) => {
      const abortController = new AbortController();
      streamAbortControllerRef.current = abortController;

      const { timezone, locale } = getClientLocaleContext();

      try {
        const response = await fetchService.post<{ conversationId: string; isStreaming: boolean }>(
          "/conversation/retry-stream",
          {
            conversationId: convId,
            id: editId,
            timezone,
            locale,
          },
          undefined,
          abortController.signal,
        );

        if (abortController.signal.aborted) {
          return;
        }

        if (response.success) {
          // Immediately mark conversation as streaming so SSE watcher and ChatMessages connect to the stream
          setIsStreaming(convId, true);
          setHasStartedStreaming(convId, true);
        } else {
          setIsStreaming(convId, false);
          setHasStartedStreaming(convId, false);
          toast.error(response.message || "Failed to retry stream");
        }
        queryClient.refetchQueries({ queryKey: [QUERY_KEYS.conversationMessages, convId] });
      } finally {
        if (streamAbortControllerRef.current === abortController) {
          streamAbortControllerRef.current = null;
        }
      }
    },
    onError: (error: unknown) => {
      if (isAbortLikeError(error)) return;
      setIsStreaming(convId, false);
      setHasStartedStreaming(convId, false);
      toast.error("Unable to regenerate response. Please try again.");
    },
  });

  const generateContent = useCallback(
    (data: {
      id: string;
      prompt: string;
      rawPrompt?: string;
      files?: File[];
      attachmentIds?: string[];
      existingAttachments?: AttachmentType[];
    }) => {
      if (generateMutation.isPending) return;

      saveDraft(isNew ? "new" : convId, {
        prompt: data.rawPrompt ?? data.prompt,
        files: data.files || [],
        existingAttachments: data.existingAttachments || [],
        editId: data.id || "",
      });

      if (isNew) {
        conversationMutation.mutate(data);
      } else {
        generateMutation.mutate({
          prompt: data.prompt,
          editId: data.id,
          files: data.files,
          attachmentIds: data.attachmentIds,
          selectedModelId: contextModelId,
        });
      }
    },
    [conversationMutation, generateMutation, contextModelId, isNew, convId, saveDraft],
  );

  const regenerateContent = useCallback(
    (targetId: string) => {
      if (!retryMutation.isPending) retryMutation.mutate({ editId: targetId });
    },
    [retryMutation],
  );

  const stopStreamMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      return await fetchService.post("/conversation/stop-stream", { conversationId });
    },
    onError: () => {
      toast.error("Unable to stop generation. Please try again.");
    },
    onSettled: () => {
      if (convId && !isNew) {
        queryClient.refetchQueries({ queryKey: [QUERY_KEYS.conversationMessages, convId] });
      }
    },
  });

  const handleStopStream = useCallback(async () => {
    // If creating conversation from /new, abort the creation request
    if (conversationAbortControllerRef.current) {
      conversationAbortControllerRef.current.abort();
      conversationAbortControllerRef.current = null;
      promptRef.current?.restoreState(getDraft("new"));
    }

    // If stream generation or retry HTTP request is in-flight, abort immediately
    if (streamAbortControllerRef.current) {
      streamAbortControllerRef.current.abort();
      streamAbortControllerRef.current = null;
    }

    if (!isNew) {
      const hasStarted = useStreamStore.getState().hasStartedStreaming(convId);

      // If AI streaming has not started emitting tokens/chunks, restore submitted prompt and files into PromptInput
      if (!hasStarted) {
        const draft = getDraft(convId);
        if (
          draft &&
          (draft.prompt || draft.files.length > 0 || draft.existingAttachments.length > 0)
        ) {
          promptRef.current?.restoreState(draft);
        }
      } else {
        queryClient.refetchQueries({ queryKey: ["coversationMessages", convId] });
      }

      setIsStreaming(convId, false);
      setHasStartedStreaming(convId, false);
      stopStreamMutation.mutate(convId);
    }
  }, [convId, isNew, getDraft, setIsStreaming, stopStreamMutation]);

  useEffect(() => {
    if (location.state?.autoStream && convId && !isNew && handledAutoStreamRef.current !== convId) {
      handledAutoStreamRef.current = convId;
      const { prompt, modelId: streamModelId, files } = location.state.autoStream;
      if (streamModelId) setModelId(String(streamModelId));

      saveDraft(convId, {
        prompt,
        files: files || [],
      });

      generateMutation.mutate({
        prompt,
        files,
        selectedModelId: streamModelId,
        targetConversationId: convId,
      });
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [
    convId,
    isNew,
    location.state,
    location.pathname,
    navigate,
    generateMutation,
    setModelId,
    saveDraft,
  ]);

  const canShowChat =
    !isNew && !isConversationLoading && !isConversationError && Boolean(conversationData);
  const canShare = !isNew && !isConversationLoading && !isConversationError;

  const metaTitle = isNew
    ? "New Chat"
    : isConversationLoading
      ? "Loading Chat..."
      : isConversationError
        ? "Conversation Not Found"
        : conversationData?.name || "Chat";

  const metaDescription = isNew
    ? "Start a new AI conversation with MKK Agent."
    : isConversationError
      ? "The requested AI conversation could not be found."
      : conversationData?.name
        ? `Chat conversation: ${conversationData.name}`
        : "View and continue your AI conversation with MKK Agent.";

  const isCurrentLoading =
    isStreaming ||
    conversationMutation.isPending ||
    generateMutation.isPending ||
    retryMutation.isPending;

  if (!convId) return <></>;

  return (
    <>
      <MetaHead title={metaTitle} description={metaDescription} />
      <ChatHeader chatId={convId} canShare={canShare} />

      {!isNew && isConversationLoading && (
        <div className="h-[calc(100dvh-2rem)] overflow-y-auto px-4 md:px-8 pb-12 pt-4">
          <ChatSkeleton />
        </div>
      )}

      {!isNew && !isConversationLoading && isConversationError && (
        <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center">
          <div className="p-4 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 mb-4 shadow-sm">
            <AlertCircle className="size-10" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Conversation Not Found
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mb-6">
            This conversation may have been deleted or you do not have permission to view it.
          </p>
          <button
            type="button"
            onClick={() => navigate("/new")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-white text-white dark:text-gray-900 font-medium text-sm transition-all duration-200 shadow-sm hover:shadow active:scale-95 cursor-pointer"
          >
            <SquarePen className="size-4" />
            New Conversation
          </button>
        </div>
      )}

      {canShowChat && (
        <ChatMessages
          key={convId}
          ref={chatMessagesRef}
          chatId={convId}
          isLoading={isCurrentLoading}
          regenerateContent={regenerateContent}
        />
      )}

      {(isNew || canShowChat) && (
        <div
          className={`absolute inset-x-0 flex flex-col items-center w-full px-4 md:px-8 transition-all duration-300 ${isNew ? "top-1/3" : "bottom-8 z-2"}`}
        >
          <div
            className={`${isNew && !isCurrentLoading ? "flex" : "hidden"} text-4xl my-8 text-center`}
          >
            Ask your query,
            <span className="lowercase first-letter:uppercase ml-2">{user?.firstName}</span>
          </div>
          <div
            className={`${isNew && isCurrentLoading ? "flex items-center gap-2" : "hidden"} my-8 text-gray-600 dark:text-gray-300`}
          >
            <Loader size={20} className="animate-spin text-indigo-500" />
            <span className="text-base font-medium">Starting conversation...</span>
          </div>
          <PromptInput
            key={convId}
            conversationId={convId}
            ref={promptRef}
            className="w-full max-w-xl md:max-w-2xl lg:max-w-3xl shadow-lg dark:shadow-gray-950/50"
            sendMessage={generateContent}
            isLoading={isCurrentLoading}
            onStop={handleStopStream}
          />
        </div>
      )}
    </>
  );
}
