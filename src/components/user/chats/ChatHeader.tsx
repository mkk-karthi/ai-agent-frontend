import { CircleChevronDown, Share } from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useOutsideClick } from "../../../hooks/useOutsideClick";
import { useActiveProviders } from "../../../hooks/useActiveProviders";
import ShareConversation from "./ShareConversation";
import { ConversationContext } from "../../../context/conversationContext";

export default function ChatHeader({
  chatId,
  canShare = true,
}: {
  chatId: string;
  canShare?: boolean;
}) {
  const { selectedModelId, setModelId } = useContext(ConversationContext);

  const { activeProviders, activeModels, isLoading, isError } = useActiveProviders();

  const [modelsOpen, setModelsOpen] = useState(false);
  const modelsMenuRef = useRef<HTMLUListElement>(null);

  const [isOpenShareModel, openShareModel] = useState(false);

  useOutsideClick(modelsMenuRef, () => setModelsOpen(false), modelsOpen);

  useEffect(() => {
    if (!modelsOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModelsOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [modelsOpen]);

  useEffect(() => {
    const models = activeModels;
    if (!models.length) return;

    const isSelectedModelActive = models.some((m) => String(m.id) === String(selectedModelId));
    if (chatId === "new" && (!selectedModelId || !isSelectedModelActive)) {
      if (models[0]?.id) setModelId(String(models[0].id));
    }

    // If last conversation message selected model is not active, automatically switch to first model
    else if (selectedModelId && !isSelectedModelActive) {
      if (models[0]?.id) setModelId(String(models[0].id));
    }
  }, [activeModels, selectedModelId, chatId, setModelId]);

  const modelName: string = useMemo(() => {
    const found = activeModels.find((m) => String(m.id) === String(selectedModelId));

    return found?.modelName ?? "-";
  }, [selectedModelId, activeModels]);

  return (
    <>
      <div className="absolute top-0 left-12 md:left-0 w-[calc(100%-56px)] md:w-full min-h-14 flex justify-between p-4 z-2">
        <div className="group/menu">
          <div
            className="flex items-center justify-between gap-x-2 cursor-pointer rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 shadow-xs hover:bg-gray-50 dark:hover:bg-gray-800 p-2 min-w-46"
            onClick={() => setModelsOpen((v) => !v)}
          >
            <div className="px-2 max-w-36 text-nowrap overflow-hidden text-ellipsis">
              {modelName}
            </div>
            <CircleChevronDown
              className={`size-4 block ${modelsOpen && "rotate-180"} transition-[rotate] duration-300 text-gray-500`}
            />
          </div>

          {!isError && (
            <ul
              ref={modelsMenuRef}
              className={`absolute left-6 md:left-2 top-12 min-w-42 ${modelsOpen ? "block pointer-events-auto" : "hidden pointer-events-none"} transition-all duration-300 mt-2 w-auto rounded-md shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10 max-h-72 overflow-y-auto`}
            >
              {isLoading
                ? "Loading"
                : activeProviders?.map((item) => (
                    <div key={item.id}>
                      <li
                        className={`w-full px-4 py-2 transition relative group/child text-gray-500 dark:text-white/60 font-semibold text-left text-sm text-nowrap cursor-pointer pointer-events-none`}
                      >
                        {item.name}
                      </li>

                      {item.models?.map((modelData) => (
                        <li
                          key={modelData.id}
                          className={`w-full pl-6 pr-4 py-2 transition relative group/child ${item.status === "ACTIVE" && modelData.status === "ACTIVE" ? "text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50 pointer-events-auto" : "text-gray-400 dark:text-white/50 text-base pointer-events-none"} text-left text-sm text-nowrap cursor-pointer ${String(selectedModelId) === String(modelData.id) && "bg-gray-100 font-semibold text-indigo-600 dark:bg-gray-700/50 dark:text-white"}`}
                          onClick={() => (setModelId(String(modelData.id)), setModelsOpen(false))}
                        >
                          {modelData.modelName}
                        </li>
                      ))}
                    </div>
                  ))}
            </ul>
          )}
        </div>
        {chatId === "new" || !canShare ? null : (
          <div
            className="flex items-center px-2.5 py-2 size-9.5 md:size-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-full shadow-xs text-gray-700 dark:text-white cursor-pointer"
            onClick={() => openShareModel(true)}
          >
            <Share className="size-4 cursor-pointer" />
            <span className="ml-2 hidden md:block text-balance">Share</span>
          </div>
        )}
      </div>

      <ShareConversation
        isModalOpen={isOpenShareModel}
        onModalUpdate={openShareModel}
        conversationId={chatId}
      />
    </>
  );
}
