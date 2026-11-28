const OAUTH_REDIRECT_STORAGE_KEY = "auth_post_login_redirect";

export function isAuthPath(pathname: string): boolean {
  return pathname === "/auth" || pathname.startsWith("/auth/");
}

export function isRestrictedAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path || typeof path !== "string") return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return false;
    if (isAuthPath(parsed.pathname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function buildLoginRedirectUrl(currentPath: string): string {
  if (!isSafeInternalPath(currentPath) || currentPath === "/") {
    return "/auth/login";
  }
  return `/auth/login?redirect=${encodeURIComponent(currentPath)}`;
}

export function getPostLoginRedirectPath(
  redirectParam: string | null | undefined,
  roleId?: number,
): string {
  if (isSafeInternalPath(redirectParam)) {
    const parsed = new URL(redirectParam, "http://localhost");
    if (isRestrictedAdminPath(parsed.pathname) && roleId !== 1) {
      return "/new";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  }

  return roleId === 1 ? "/admin" : "/new";
}

export function saveOAuthRedirect(redirectParam: string | null | undefined): void {
  if (typeof sessionStorage === "undefined") return;
  if (isSafeInternalPath(redirectParam)) {
    sessionStorage.setItem(OAUTH_REDIRECT_STORAGE_KEY, redirectParam);
  } else {
    sessionStorage.removeItem(OAUTH_REDIRECT_STORAGE_KEY);
  }
}

export function consumeOAuthRedirect(): string | null {
  if (typeof sessionStorage === "undefined") return null;
  const saved = sessionStorage.getItem(OAUTH_REDIRECT_STORAGE_KEY);
  sessionStorage.removeItem(OAUTH_REDIRECT_STORAGE_KEY);
  return saved;
}
