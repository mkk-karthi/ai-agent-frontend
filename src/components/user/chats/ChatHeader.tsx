import { Check, ChevronDown, ChevronRight, CircleChevronDown, Share } from "lucide-react";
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
  const [expandedProviders, setExpandedProviders] = useState<Record<string, boolean>>({});
  const modelsMenuRef = useRef<HTMLDivElement>(null);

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

  const defaultExpandedProviderId = useMemo(() => {
    if (!activeProviders.length) return null;
    const selectedProvider = activeProviders.find((provider) =>
      provider.models?.some((m) => String(m.id) === String(selectedModelId)),
    );
    return String(selectedProvider?.id ?? activeProviders[0].id);
  }, [activeProviders, selectedModelId]);

  const toggleProvider = (providerId: string) => {
    setExpandedProviders((prev) => {
      const current = prev[providerId] ?? providerId === defaultExpandedProviderId;
      return {
        ...prev,
        [providerId]: !current,
      };
    });
  };

  const selectedModel = useMemo(() => {
    return activeModels.find((m) => String(m.id) === String(selectedModelId));
  }, [selectedModelId, activeModels]);

  const modelName: string = selectedModel?.modelName ?? "-";

  return (
    <>
      <div className="absolute top-0 left-12 md:left-0 w-[calc(100%-56px)] md:w-full min-h-14 flex justify-between p-4 z-2">
        <div ref={modelsMenuRef} className="relative group/menu">
          <div
            className="flex items-center justify-between gap-x-2 cursor-pointer rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 shadow-xs hover:bg-gray-50 dark:hover:bg-gray-800 p-2 min-w-46"
            title={selectedModel ? `${selectedModel.providerName} → ${selectedModel.modelName}` : undefined}
            onClick={() => setModelsOpen((v) => !v)}
          >
            <div className="px-2 max-w-36 text-nowrap overflow-hidden text-ellipsis">
              {modelName}
            </div>
            <CircleChevronDown
              className={`size-4 block ${modelsOpen && "rotate-180"} transition-[rotate] duration-300 text-gray-500`}
            />
          </div>

          {!isError && modelsOpen && (
            <div
              role="tree"
              aria-label="Providers and models"
              className="absolute left-0 top-12 min-w-60 max-w-72 mt-1 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10 max-h-80 overflow-y-auto py-1.5"
            >
              {isLoading ? (
                <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">Loading...</div>
              ) : !activeProviders?.length ? (
                <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                  No models available
                </div>
              ) : (
                activeProviders.map((provider) => {
                  const providerId = String(provider.id);
                  const isExpanded =
                    expandedProviders[providerId] ?? providerId === defaultExpandedProviderId;
                  const hasSelectedModel = provider.models?.some(
                    (m) => String(m.id) === String(selectedModelId),
                  );

                  return (
                    <div
                      key={provider.id}
                      role="treeitem"
                      aria-expanded={isExpanded}
                      className="px-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleProvider(providerId)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {isExpanded ? (
                            <ChevronDown className="size-4 shrink-0 text-gray-400" />
                          ) : (
                            <ChevronRight className="size-4 shrink-0 text-gray-400" />
                          )}
                          <span className="truncate">{provider.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {hasSelectedModel && (
                            <span className="size-1.5 rounded-full bg-indigo-500" />
                          )}
                          <span className="text-xs font-normal text-gray-400 dark:text-gray-500">
                            {provider.models?.length ?? 0}
                          </span>
                        </span>
                      </button>

                      {isExpanded && provider.models?.length > 0 && (
                        <ul
                          role="group"
                          className="ml-4 pl-2.5 border-l border-gray-200 dark:border-gray-700 my-0.5 space-y-0.5"
                        >
                          {provider.models.map((modelData) => {
                            const isActive =
                              provider.status === "ACTIVE" && modelData.status === "ACTIVE";
                            const isSelected = String(selectedModelId) === String(modelData.id);

                            return (
                              <li
                                key={modelData.id}
                                role="treeitem"
                                aria-selected={isSelected}
                                onClick={() => {
                                  if (!isActive) return;
                                  setModelId(String(modelData.id));
                                  setModelsOpen(false);
                                }}
                                className={`relative flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-sm transition-colors ${
                                  isActive
                                    ? "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                                    : "cursor-not-allowed text-gray-400 dark:text-white/40 pointer-events-none"
                                } ${
                                  isSelected
                                    ? "bg-indigo-50 text-indigo-600 font-semibold dark:bg-indigo-500/15 dark:text-indigo-300"
                                    : "text-gray-700 dark:text-gray-300"
                                }`}
                              >
                                <span className="truncate">{modelData.modelName}</span>
                                {isSelected && (
                                  <Check className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })
              )}
            </div>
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
