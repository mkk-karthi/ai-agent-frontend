import { queryClient } from "./queryClient";
import { useAppStore } from "../stores/AppStore";
import { useStreamStore } from "../stores/StreamStore";
import { useUserStore } from "../stores/UserStore";

export function clearAllClientData(): void {
  const { setUser, setAccessToken } = useUserStore.getState();
  setAccessToken("");
  setUser(null);

  useStreamStore.setState({
    activeStreamIds: [],
    streamingStartedIds: [],
    drafts: {},
  });

  void queryClient.cancelQueries();
  setTimeout(() => {
    queryClient.clear();
  }, 0);

  try {
    useUserStore.persist?.clearStorage?.();
    useAppStore.persist?.clearStorage?.();
  } catch {
    // ignore storage errors
  }
}
