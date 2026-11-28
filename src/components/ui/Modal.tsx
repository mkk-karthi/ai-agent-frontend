import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { ModalProps } from "../../types/components";

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  className,
  size = "md",
}: ModalProps) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  // Handle open / close animation
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);

      timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isOpen, shouldRender]);

  // Escape key + body scroll lock
  useEffect(() => {
    if (!shouldRender) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape, true);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleEscape, true);
      document.body.style.overflow = originalOverflow;
    };
  }, [shouldRender, onClose]);

  if (!shouldRender) {
    return null;
  }

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center w-dvw bg-black/50 p-4 ${isClosing ? "animate-[overlayOut_0.2s_ease-in_forwards]" : "animate-[overlayIn_0.2s_ease-out_forwards]"}`}
      onMouseDown={onClose}
    >
      <div
        className={`flex w-full ${sizeClasses[size]} ${className} max-h-[90vh] flex-col overflow-hidden rounded-lg bg-white dark:bg-gray-900 shadow-xl ${isClosing ? "animate-[zoomOut_0.2s_ease-in_forwards]" : "animate-[zoomIn_0.2s_ease-out_forwards]"}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Header */}
        {title ? (
          <>
            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 dark:border-white/10 px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>

              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-2 text-gray-700 dark:text-white border border-gray-300 dark:border-white/9 bg-white dark:bg-white/2 hover:bg-gray-50 dark:hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 dark:bg-gray-800/50">
              {children}
            </div>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
