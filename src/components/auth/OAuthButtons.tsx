import { saveOAuthRedirect } from "../../lib/authRedirect";
import GithubIcon from "../ui/GithubIcon";
import GoogleIcon from "../ui/GoogleIcon";

interface OAuthButtonsProps {
  mode: "signin" | "signup";
  redirectTo?: string | null;
}

const PROVIDERS = [
  { key: "google", label: "Google", Icon: GoogleIcon },
  { key: "github", label: "GitHub", Icon: GithubIcon },
] as const;

export default function OAuthButtons({ mode, redirectTo }: OAuthButtonsProps): React.ReactElement {
  const actionText = mode === "signin" ? "Sign in" : "Sign up";

  return (
    <>
      {PROVIDERS.map(({ key, label, Icon }) => (
        <button
          key={key}
          type="button"
          onClick={() => {
            saveOAuthRedirect(redirectTo);
            window.location.assign(`/api/auth/${key}`);
          }}
          className="flex justify-center items-center gap-x-3 w-full rounded-md px-4 py-2 text-sm font-semibold text-gray-700 dark:text-white border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 transition-all cursor-pointer"
        >
          <Icon size={16} />
          <span>
            {actionText} with {label}
          </span>
        </button>
      ))}
    </>
  );
}
