import React, { useState } from "react";
import Modal from "../../ui/Modal";
import { Download, FileText, AlertCircle, Loader } from "lucide-react";
import { toast } from "react-toastify";
import type { FilePreviewModalProps } from "../../../types/components";
import { formatFileSize, getAttachmentEndpoint, getAttachmentKind } from "../../../common";
import { fetchService } from "../../../lib/fetchService";
import { useQuery } from "@tanstack/react-query";
import { useAttachmentBlobUrl, downloadAttachmentFile } from "../../../hooks/useAttachmentUrl";

export default function FilePreviewModal({
  isOpen,
  onClose,
  attachment,
  isShared = false,
}: FilePreviewModalProps): React.ReactElement | null {
  const [downloading, setDownloading] = useState(false);

  const kind = getAttachmentKind(attachment?.mimeType, attachment?.originalName);
  const isImage = kind === "image";
  const isPdf = kind === "pdf";
  const isTextual = kind === "text" || kind === "code";

  const endpoint = attachment ? getAttachmentEndpoint(attachment.id, isShared) : "";

  const {
    data: textContent,
    isLoading: isTextLoading,
    isError: isTextError,
  } = useQuery({
    queryKey: ["attachment-content", attachment?.id, isShared],
    queryFn: async () => {
      if (!endpoint) return "";
      return await fetchService.get(endpoint, undefined, "text");
    },
    enabled: Boolean(isOpen && attachment && isTextual),
    staleTime: 5 * 60 * 1000,
  });

  const {
    blobUrl,
    isLoading: isBlobLoading,
    isError: isBlobError,
  } = useAttachmentBlobUrl(endpoint, Boolean(isOpen && attachment && (isImage || isPdf)));

  if (!attachment) return null;

  const handleDownload = async () => {
    if (!endpoint || downloading) return;
    setDownloading(true);
    try {
      await downloadAttachmentFile(endpoint, attachment.originalName);
    } catch {
      toast.error("Unable to download file. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const renderLoading = (label: string) => (
    <div className="flex flex-col items-center gap-2 text-gray-500">
      <Loader size={24} className="animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );

  const renderError = (message: string) => (
    <div className="flex flex-col items-center gap-2 text-red-500">
      <AlertCircle size={24} />
      <span className="text-sm">{message}</span>
    </div>
  );

  const renderPreviewBody = () => {
    if (isImage) {
      if (isBlobLoading) return renderLoading("Loading image...");
      if (isBlobError) return renderError("Unable to load image preview.");
      if (!blobUrl) return null;
      return (
        <img
          src={blobUrl}
          alt={attachment.originalName}
          className="w-auto max-w-full object-contain rounded"
        />
      );
    }

    if (isPdf) {
      if (isBlobLoading) return renderLoading("Loading PDF...");
      if (isBlobError) return renderError("Unable to load PDF preview.");
      if (!blobUrl) return null;
      return (
        <iframe
          src={blobUrl}
          title={attachment.originalName}
          className="w-full h-[65vh] rounded border border-gray-200 dark:border-white/10"
        />
      );
    }

    if (isTextual) {
      if (isTextLoading) return renderLoading("Loading preview...");
      if (isTextError) return renderError("Unable to load file preview.");
      return (
        <pre className="w-full h-full max-h-[65vh] overflow-auto p-4 text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap wrap-break-word rounded bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 select-text">
          {textContent}
        </pre>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-gray-500 dark:text-gray-400 gap-3">
        <FileText size={48} className="text-blue-500 stroke-1" />
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">
            Preview not available for this file type
          </p>
          <p className="text-xs mt-1">You can download the file to view it on your device.</p>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition cursor-pointer disabled:opacity-50"
        >
          {downloading ? <Loader size={14} className="animate-spin" /> : <Download size={14} />}
          Download {attachment.originalName}
        </button>
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" title={attachment.originalName}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pb-2 border-b border-gray-200 dark:border-white/10">
          <span>
            {formatFileSize(attachment.size)} • {attachment.mimeType}
          </span>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white! font-medium text-xs transition cursor-pointer disabled:opacity-50"
          >
            {downloading ? <Loader size={14} className="animate-spin" /> : <Download size={14} />}
            {downloading ? "Downloading..." : "Download"}
          </button>
        </div>

        <div className="overflow-auto rounded-lg flex items-center justify-center bg-gray-50 dark:bg-gray-900/50 p-2">
          {renderPreviewBody()}
        </div>
      </div>
    </Modal>
  );
}
