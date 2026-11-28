import { AlertCircle, Check, Copy, Pencil, RefreshCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { MarkdownComponent } from "./MarkdownComponent";
import { useCallback, useContext, useEffect, useState } from "react";
import type { ChatMessageType } from "../../../types/conversation";
import { ConversationContext } from "../../../context/conversationContext";
import FileAttachment from "./FileAttachment";
import { fetchService } from "../../../lib/fetchService";
import { queryClient } from "../../../lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import type { apiResponse } from "../../../types/type";
import { QUERY_KEYS } from "../../../common";

export default function ChatMessage({
  item,
  isEdit,
  isRetry,
  regenerateContent,
  isShared = false,
}: {
  item: ChatMessageType;
  isEdit: boolean;
  isRetry: boolean;
  regenerateContent: (v: string) => void;
  isShared?: boolean;
}) {
  const { editData, setEditData } = useContext(ConversationContext);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"HELPFUL" | "UNHELPFUL" | null | undefined>(
    item.feedback,
  );

  useEffect(() => {
    setFeedback(item.feedback);
  }, [item.feedback]);

  const feedbackMutation = useMutation({
    mutationFn: async (nextFeedback: "HELPFUL" | "UNHELPFUL" | null) => {
      const response = await fetchService.patch(`/conversation/message/${item.id}/feedback`, {
        feedback: nextFeedback,
      });
      return response;
    },
    onSuccess: (data: apiResponse<{}>, nextFeedback) => {
      if (data.success) {
        setFeedback(nextFeedback);

        queryClient.setQueriesData({ queryKey: [QUERY_KEYS.conversationMessages] }, (oldData: any) => {
          if (!oldData?.pages) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page: any) => ({
              ...page,
              data: page.data?.map((msg: any) =>
                msg.id === item.id ? { ...msg, feedback: nextFeedback } : msg,
              ),
            })),
          };
        });

        toast.success("Thanks for feedback");
      } else {
        toast.error(data.message || "Unable to update feedback. Please try again.");
      }
    },
    onError: () => {
      toast.error("Unable to update feedback. Please try again.");
    },
  });

  const handleFeedback = useCallback(
    (type: "HELPFUL" | "UNHELPFUL") => {
      if (feedbackMutation.isPending) return;
      const nextFeedback = feedback === type ? null : type;
      feedbackMutation.mutate(nextFeedback);
    },
    [feedback, feedbackMutation],
  );

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const isUser = item.role === "USER";
  const isError = Boolean(item.isError);

  return (
    <div
      className={`flex flex-col my-2 md:m-4 px-4 ${isUser ? "justify-end items-end" : "justify-start"}`}
    >
      {item.attachments && item.attachments.length > 0 && (
        <div
          className={`flex flex-wrap gap-2 mb-2 ${isUser ? "justify-end max-w-3/4 ml-auto" : "justify-start w-full"}`}
        >
          {item.attachments.map((att) => (
            <FileAttachment key={att.id} attachment={att} isShared={isShared} />
          ))}
        </div>
      )}

      {isError ? (
        <div className="w-full max-w-3xl rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-red-800 dark:text-red-200">
          <div className="flex items-center gap-2 font-medium text-red-600 dark:text-red-400 mb-1">
            <AlertCircle size={18} />
            <span>Generation failed</span>
          </div>
          <div className="text-sm">
            <MarkdownComponent source={item.message} />
          </div>
        </div>
      ) : (
        <div
          className={`${isUser ? "w-fit max-w-3/4 ml-auto bg-gray-100 text-gray-900 dark:bg-gray-800/80 dark:text-white rounded-4xl text-left" : "w-full text-gray-900 dark:text-gray-100"} p-4`}
        >
          <MarkdownComponent source={item.message} />
        </div>
      )}

      <div className={`flex items-center gap-1 mt-1 ${isUser ? "max-w-3/4" : "w-full"}`}>
        <button
          type="button"
          className="p-2 cursor-pointer hover:opacity-80 rounded"
          title={copied ? "Copied" : "Copy"}
          onClick={() => !copied && handleCopy(item.rawMessage)}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>

        {isEdit && editData?.id !== item.id && (
          <button
            type="button"
            className="p-2 cursor-pointer hover:opacity-80 rounded"
            title="Edit"
            onClick={() => setEditData(item)}
          >
            <Pencil size={16} />
          </button>
        )}

        {(isRetry || (isError && !isShared)) && (
          <button
            type="button"
            className={`p-2 cursor-pointer hover:opacity-80 rounded ${isError ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"} flex items-center gap-1`}
            title="Retry"
            onClick={() => regenerateContent(item.id)}
          >
            <RefreshCw size={16} />
            {isError && <span className="text-xs">Retry</span>}
          </button>
        )}

        {!isUser && !isError && !isShared && (
          <>
            <button
              type="button"
              disabled={feedbackMutation.isPending}
              className={`p-2 cursor-pointer hover:opacity-80 rounded transition-colors disabled:opacity-50 ${
                feedback === "HELPFUL"
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
              title={feedback === "HELPFUL" ? "Remove helpful rating" : "Helpful"}
              onClick={() => handleFeedback("HELPFUL")}
            >
              <ThumbsUp size={16} className={feedback === "HELPFUL" ? "fill-current" : ""} />
            </button>

            <button
              type="button"
              disabled={feedbackMutation.isPending}
              className={`p-2 cursor-pointer hover:opacity-80 rounded transition-colors disabled:opacity-50 ${
                feedback === "UNHELPFUL"
                  ? "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
              title={feedback === "UNHELPFUL" ? "Remove unhelpful rating" : "Not helpful"}
              onClick={() => handleFeedback("UNHELPFUL")}
            >
              <ThumbsDown size={16} className={feedback === "UNHELPFUL" ? "fill-current" : ""} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
