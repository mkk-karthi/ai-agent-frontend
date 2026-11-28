import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchService } from "../lib/fetchService";
import { QUERY_KEYS } from "../common";
import type { ProviderWithModels } from "../types/components";

export function useActiveProviders() {
  const query = useQuery({
    queryKey: [QUERY_KEYS.providers],
    queryFn: async () => {
      const res = await fetchService.get<ProviderWithModels[]>("/provider");
      if (res.success && Array.isArray(res.data)) {
        return res.data;
      }
      return [];
    },
  });

  const activeProviders = useMemo(() => {
    const providers = query.data ?? [];
    return providers
      .filter(
        (provider) =>
          provider.status === "ACTIVE" &&
          provider.models.some((model) => model.status === "ACTIVE"),
      )
      .map((provider) => ({
        ...provider,
        models: (provider.models || [])
          .filter((m) => m.status === "ACTIVE")
          .map((m) => ({ ...m, providerName: provider.name })),
      }));
  }, [query.data]);

  const activeModels = useMemo(() => {
    return activeProviders.flatMap((provider) =>
      provider.models
        .filter((model) => model.status === "ACTIVE")
        .map((model) => ({
          ...model,
          id: String(model.id),
          providerName: provider.name,
        })),
    );
  }, [activeProviders]);

  return {
    ...query,
    activeProviders,
    activeModels,
  };
}
