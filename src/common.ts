export const QUERY_KEYS = {
  conversations: "coversations",
  conversationMessages: "coversationMessages",
  providers: "providers",
  providerLimits: "provider-limits",
} as const;

export const OAUTH_REDIRECT_STORAGE_KEY = "auth_post_login_redirect";

export const OAUTH_PROVIDER_LABELS: Record<string, string> = {
  google: "Google",
  github: "GitHub",
};

export const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_failed: "Google sign-in failed. Please try again.",
  github_failed: "GitHub sign-in failed. Please try again.",
  google_not_configured: "Google sign-in is currently unavailable.",
  github_not_configured: "GitHub sign-in is currently unavailable.",
};

export function formatNumber(value: number): string | number {
  if (value >= 1e6) {
    return (value / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (value >= 1e3) {
    return (value / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return value;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Parses human-readable token limit inputs such as "100K", "1.5M", or "50000".
 * Returns `null` when empty, or `NaN` when invalid.
 */
export function parseTokenLimitInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, "");
  if (!cleaned) return null;

  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([kKmM])?$/);
  if (!match) return Number.NaN;

  const base = Number(match[1]);
  const suffix = match[2]?.toUpperCase();
  const multiplier = suffix === "M" ? 1_000_000 : suffix === "K" ? 1_000 : 1;
  return Math.round(base * multiplier);
}

const TEXT_EXTENSIONS = [
  ".txt",
  ".md",
  ".csv",
  ".json",
  ".xml",
  ".html",
  ".css",
  ".js",
  ".ts",
  ".py",
  ".sql",
  ".sh",
];

export function getAttachmentKind(
  mimeType = "",
  fileName = "",
): "image" | "pdf" | "text" | "word" | "sheet" | "code" | "other" {
  const mime = mimeType.toLowerCase();
  const name = fileName.toLowerCase();

  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (mime.includes("word") || /\.(doc|docx)$/i.test(name)) return "word";
  if (mime.includes("csv") || mime.includes("spreadsheet") || /\.(csv|xlsx|xls)$/i.test(name))
    return "sheet";
  if (
    mime.includes("json") ||
    mime.includes("xml") ||
    mime.includes("javascript") ||
    /\.(json|xml|html|css|js|ts|jsx|tsx|py|sql)$/i.test(name)
  )
    return "code";
  if (mime.startsWith("text/") || TEXT_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return "text";
  }

  return "other";
}

export function getAttachmentEndpoint(attachmentId: string, isShared = false): string {
  return isShared
    ? `/shared/attachment/${attachmentId}`
    : `/conversation/attachment/${attachmentId}`;
}

export function getStaticAssetUrl(path?: string | null): string {
  if (!path) return "";
  if (
    path.startsWith("blob:") ||
    path.startsWith("data:") ||
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  const backendUrl = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_URL;
  if (backendUrl) {
    const cleanBase = backendUrl.replace(/\/api\/?$/, "").replace(/\/+$/, "");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
  }

  return path;
}

export function getClientLocaleContext(): { timezone?: string; locale?: string } {
  const timezone =
    typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined;
  const locale = typeof navigator !== "undefined" ? navigator.language : undefined;
  return { timezone, locale };
}
