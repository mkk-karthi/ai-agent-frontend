import { useQuery } from "@tanstack/react-query";
import { fetchService } from "../../../lib/fetchService";
import { formatNumber } from "../../../common";
import type { ProviderLimitInfo } from "../../../types/type";
import { Activity, Clock, Calendar, AlertCircle } from "lucide-react";

export function Usage() {
  const {
    data: providerLimits,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["providerLimits"],
    queryFn: async (): Promise<ProviderLimitInfo[]> => {
      const res = await fetchService.get(`/provider/limits`);
      return res.data ?? [];
    },
    staleTime: 1000 * 60,
  });

  const renderLimitBar = (label: string, icon: React.ReactNode, used = 0, max?: number | null) => {
    const hasLimit = typeof max === "number" && max > 0;
    const percentage = hasLimit ? Math.min(100, Math.round((used / max) * 100)) : 0;
    const isExceeded = hasLimit && used >= max;
    const isWarning = hasLimit && percentage >= 80 && !isExceeded;

    return (
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between text-gray-600 dark:text-gray-300">
          <span className="flex items-center gap-1 font-medium">
            {icon}
            {label}
            <span className="text-[11px] font-normal text-gray-400 dark:text-gray-500">
              {hasLimit ? `(${formatNumber(max)} limit)` : `(${formatNumber(used)} used)`}
            </span>
          </span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {hasLimit ? (
              <span
                className={
                  isExceeded
                    ? "text-rose-500 font-semibold"
                    : isWarning
                      ? "text-amber-500 font-semibold"
                      : "text-gray-700 dark:text-gray-300 font-medium"
                }
              >
                {percentage}% used
              </span>
            ) : (
              <span className="font-normal text-gray-400 dark:text-gray-500">Unlimited</span>
            )}
          </span>
        </div>
        {hasLimit && (
          <div className="w-full bg-gray-200 dark:bg-gray-700/60 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isExceeded
                  ? "bg-rose-500"
                  : isWarning
                    ? "bg-amber-500"
                    : "bg-indigo-600 dark:bg-indigo-400"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-xl mx-auto p-4 flex items-center justify-center min-h-40">
        <div className="text-sm text-gray-500 dark:text-gray-400">Loading usage limits...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full max-w-xl mx-auto p-4 flex items-center justify-center min-h-40 text-red-500 text-sm gap-2">
        <AlertCircle className="size-4" />
        <span>Failed to load usage limits.</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto p-2 space-y-4">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Provider Usage Windows & Limits
        </h3>
        <p className="text-md text-gray-500 dark:text-gray-400">
          Current consumption across active rolling quota windows.
        </p>
      </div>

      {providerLimits && providerLimits.length > 0 ? (
        <div className="space-y-3">
          {providerLimits.map((provider) => (
            <div
              key={provider.id}
              className="rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/70 dark:bg-gray-800/40 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-md font-bold text-gray-900 dark:text-white capitalize">
                  {provider.name}
                </span>
                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                  Active Quota Windows
                </span>
              </div>

              <div className="space-y-4 pt-3 border-t border-gray-100 dark:border-white/5">
                {renderLimitBar(
                  "Hourly Window",
                  <Clock className="size-3 text-indigo-500" />,
                  provider.usedHourlyTokens ?? 0,
                  provider.maxHourlyTokens,
                )}
                {renderLimitBar(
                  "Daily Window",
                  <Calendar className="size-3 text-emerald-500" />,
                  provider.dailyTokensUsed ?? 0,
                  provider.maxDailyTokens,
                )}
                {renderLimitBar(
                  "Monthly Window",
                  <Activity className="size-3 text-sky-500" />,
                  provider.monthlyTokensUsed ?? 0,
                  provider.maxMonthlyTokens,
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 dark:border-white/10 p-6 text-center text-xs text-gray-500 dark:text-gray-400">
          No active providers configured.
        </div>
      )}
    </div>
  );
}
