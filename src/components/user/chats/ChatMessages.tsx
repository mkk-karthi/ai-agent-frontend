import React, {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { parseMarkdown } from "@tanstack/markdown/parser";
import { streamingMarkdownExtension } from "@tanstack/markdown/extensions/streaming";
import { fetchService } from "../../../lib/fetchService";
import { useInfiniteScroll } from "../../../hooks/useInfinityScroll";
import { MarkdownComponent } from "./MarkdownComponent";
import { ChevronDown, Loader } from "lucide-react";
import ChatMessage from "./ChatMessage";
import ChatSkeleton from "./ChatSkeleton";
import type {
  ChatMessagesProps,
  ChatMessagesRef,
  ChatMessagesType,
} from "../../../types/components";
import { QUERY_KEYS } from "../../../common";
import { useNavigate } from "react-router-dom";
import { ConversationContext } from "../../../context/conversationContext";
import { useStreamStore } from "../../../stores/StreamStore";
import { useConversationStream } from "../../../hooks/useConversationStream";

const STREAM_EXTENSIONS = [streamingMarkdownExtension()];

export default forwardRef<ChatMessagesRef, ChatMessagesProps>(function ChatMessages(
  { chatId, regenerateContent, isLoading: propIsLoading, isShared = false },
  ref,
) {
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const { setModelId } = useContext(ConversationContext);
  const navigate = useNavigate();

  const isConvStreaming = useStreamStore((s) => s.isStreaming(chatId));
  const isLoading = propIsLoading !== undefined ? propIsLoading : isConvStreaming;

  // Live SSE streaming handled directly within ChatMessages, keeping streamedText local
  const { streamedText, setStreamedText } = useConversationStream(chatId, isConvStreaming);

  const queryKey = useMemo(
    () => [isShared ? "sharedCoversationMessages" : QUERY_KEYS.conversationMessages, chatId],
    [isShared, chatId],
  );

  const { data, dataUpdatedAt, error, fetchNextPage, hasNextPage, isFetchingNextPage, status } =
    useInfiniteQuery({
      queryKey,
      queryFn: async ({ pageParam }: { pageParam: string | null }): Promise<ChatMessagesType> => {
        const basePath = isShared ? "/shared/conversation/messages" : "/conversation/messages";
        const endpoint = `${basePath}/${chatId}?nextToken=${pageParam}&pageSize=10`;
        const res = await fetchService.get(endpoint);

        if (res.code === 200) {
          if (res.data?.data?.length > 0) {
            return {
              ...res.data,
              data: res.data.data.map((v: ChatMessagesType["data"][0]) => ({
                ...v,
                rawMessage: v.message,
                message: parseMarkdown(v.message),
                attachments: v.attachments || [],
              })),
            };
          }
          return { data: [], nextToken: "" };
        } else if (res.code === 404 && !isShared) {
          navigate("/new", { replace: true });
          return { data: [], nextToken: "" };
        }
        throw new Error(res.message || "Unable to load messages.");
      },
      initialPageParam: "",
      getNextPageParam: (lastPage) => lastPage.nextToken || undefined,
    });

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const hasScrolledInitialRef = useRef(false);
  const streamDataTimestampRef = useRef<number>(0);

  // Scroll to bottom once when conversation messages first load
  useLayoutEffect(() => {
    const container = chatContainerRef.current;
    if (!container || hasScrolledInitialRef.current || !data?.pages?.[0]?.data?.length) return;

    container.scrollTop = container.scrollHeight;
    hasScrolledInitialRef.current = true;
  }, [data]);

  // Keep streamedText visible until post-stream refetch updates query data, preventing scroll jump
  useLayoutEffect(() => {
    if (isLoading) {
      streamDataTimestampRef.current = dataUpdatedAt;
      return;
    }

    if (streamedText && dataUpdatedAt > streamDataTimestampRef.current) {
      setStreamedText("");
    }
  }, [isLoading, streamedText, dataUpdatedAt, setStreamedText]);

  // Infinite scroll for loading older messages at the top
  const loaderRef = useInfiniteScroll({
    isLoading: isFetchingNextPage,
    hasMore: hasNextPage,
    loadMore: async () => {
      const container = chatContainerRef.current;
      if (!container) return;

      const previousScrollHeight = container.scrollHeight;
      const previousScrollTop = container.scrollTop;

      if (hasNextPage && !isFetchingNextPage) await fetchNextPage();

      requestAnimationFrame(() => {
        const newScrollHeight = container.scrollHeight;
        container.scrollTop = previousScrollTop + (newScrollHeight - previousScrollHeight);
      });
    },
  });

  // Set model from last message only on initial conversation load
  useEffect(() => {
    if (setModelId && data?.pages[0]?.data?.[0] && !isLoading && !streamedText) {
      setModelId(data.pages[0].data[0].modelId);
    }
  }, [data, setModelId, isLoading, streamedText]);

  const scrollToBottom = useCallback(() => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      scrollToBottom,
    }),
    [scrollToBottom],
  );

  const handleScroll = useCallback(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    // Show button if user scrolls up > 300px from the bottom
    const isScrolledUp =
      container.scrollHeight - container.scrollTop - container.clientHeight > 300;
    setShowScrollBottom(isScrolledUp);
  }, []);

  const handleRegenerate = useCallback(
    (id: string) => {
      regenerateContent?.(id);
    },
    [regenerateContent],
  );

  return (
    <div
      ref={chatContainerRef}
      className="relative h-[calc(100dvh-2rem)] overflow-y-scroll px-4 md:px-8 pb-12"
      style={{ overflowAnchor: "none" }}
      onScroll={handleScroll}
    >
      <div
        className={`sticky top-[82vh] md:top-[75vh] w-full flex justify-center z-15 ${
          showScrollBottom
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-10 pointer-events-none"
        }`}
      >
        <ChevronDown
          size={32}
          className="p-1 rounded-full bg-white dark:bg-gray-700/50 text-gray-700 dark:text-white cursor-pointer border border-gray-300 dark:border-gray-200/50 shadow-xs hover:bg-gray-50 backdrop-blur-xs"
          onClick={scrollToBottom}
        />
      </div>

      {status === "pending" ? (
        <ChatSkeleton />
      ) : status === "error" ? (
        <div className="flex justify-center items-center size-full text-sm text-gray-500 dark:text-gray-400">
          Unable to load messages. Please refresh and try again.
        </div>
      ) : (
        <div className="flex my-6 flex-col-reverse gap-3 overflow-hidden">
          <div className="h-2 w-full" />
          {isLoading && !streamedText && (
            <div className="flex items-center gap-2 w-fit mx-10 my-4 p-4 bg-gray-100 dark:bg-gray-800/80 rounded-4xl min-h-7.5">
              <span className="flex items-center gap-1.5">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-1.5 rounded-full bg-gray-900 dark:bg-white animate-bounce"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </span>
            </div>
          )}
          {streamedText && (
            <div className="flex justify-start m-4 px-4">
              <div className="px-4 py-2 w-full">
                <MarkdownComponent
                  source={streamedText}
                  extensions={STREAM_EXTENSIONS}
                  frontmatter={false}
                  headingIds={false}
                />
              </div>
            </div>
          )}

          {data?.pages.map((page, i) => (
            <React.Fragment key={page.nextToken || i}>
              {page?.data?.map(
                (item, j) =>
                  item.rawMessage && (
                    <ChatMessage
                      key={item.id}
                      item={item}
                      isEdit={!isShared && !isLoading && item.role === "USER"}
                      isRetry={
                        !isShared && i === 0 && j === 0 && !isLoading && item.role === "ASSISTANT"
                      }
                      regenerateContent={handleRegenerate}
                      isShared={isShared}
                    />
                  ),
              )}
            </React.Fragment>
          ))}
          <div
            ref={loaderRef}
            className="flex justify-center items-center w-full py-4 min-h-10 text-gray-500"
          >
            {isFetchingNextPage && (
              <div className="flex items-center gap-2 text-sm">
                <Loader size={16} className="animate-spin text-gray-400" />
                <span>Loading older messages...</span>
              </div>
            )}
            {error && <p className="text-sm text-red-500">Failed to load older messages</p>}
          </div>
        </div>
      )}
    </div>
  );
});
