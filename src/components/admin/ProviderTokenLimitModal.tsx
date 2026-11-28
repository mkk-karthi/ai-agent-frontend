import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "../ui/Modal";
import {
  providerTokenLimitSchema,
  type providerTokenLimitInput,
} from "../../schemas/providerSchema";
import { Clock, Calendar, Activity, Gauge } from "lucide-react";
import type { ProviderTokenLimitModalProps } from "../../types/components";
import { formatNumber, parseTokenLimitInput } from "../../common";

const LIMIT_FIELDS = [
  {
    name: "maxHourlyTokens" as const,
    label: "Hourly Window Limit",
    placeholder: "e.g. 50000 or 50K",
    description: "Rolling 1-hour quota per user account.",
    Icon: Clock,
    iconColor: "text-indigo-500",
  },
  {
    name: "maxDailyTokens" as const,
    label: "Daily Limit",
    placeholder: "e.g. 500000 or 500K",
    description: "Rolling 24-hour quota per user account.",
    Icon: Calendar,
    iconColor: "text-emerald-500",
  },
  {
    name: "maxMonthlyTokens" as const,
    label: "Monthly Limit",
    placeholder: "e.g. 5000000 or 5M",
    description: "Rolling 30-day quota per user account.",
    Icon: Activity,
    iconColor: "text-sky-500",
  },
];

export default function ProviderTokenLimitModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  provider,
}: ProviderTokenLimitModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<providerTokenLimitInput>({
    resolver: zodResolver(providerTokenLimitSchema),
    defaultValues: {
      maxHourlyTokens: provider?.maxHourlyTokens ?? null,
      maxDailyTokens: provider?.maxDailyTokens ?? null,
      maxMonthlyTokens: provider?.maxMonthlyTokens ?? null,
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        maxHourlyTokens: provider?.maxHourlyTokens ?? null,
        maxDailyTokens: provider?.maxDailyTokens ?? null,
        maxMonthlyTokens: provider?.maxMonthlyTokens ?? null,
      });
    }
  }, [isOpen, provider, reset]);

  const handleFormSubmit = (data: providerTokenLimitInput) => {
    const monthly = data.maxMonthlyTokens ?? null;
    const daily = data.maxDailyTokens ?? monthly;
    const hourly = data.maxHourlyTokens ?? daily;

    onSubmit({
      maxHourlyTokens: hourly,
      maxDailyTokens: daily,
      maxMonthlyTokens: monthly,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={provider ? `Token Limits: ${provider.name}` : "Token Usage Limits"}
      size="md"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
        <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 p-3.5 flex items-start gap-2.5">
          <Gauge className="size-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs text-indigo-900 dark:text-indigo-200 space-y-1">
            <p className="font-semibold">Provider Quota Constraints</p>
            <p className="text-indigo-700 dark:text-indigo-300">
              Supports suffixes like 100K or 1.5M. Empty inner windows cascade from larger limits
              (Monthly → Daily → Hourly).
            </p>
          </div>
        </div>

        {errors.root && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 p-2.5 text-xs text-red-600 dark:text-red-400">
            {errors.root.message}
          </div>
        )}

        <div className="space-y-4">
          {LIMIT_FIELDS.map(({ name, label, placeholder, description, Icon, iconColor }) => {
            const currentLimit = provider?.[name];
            const fieldError = errors[name];

            return (
              <div key={name}>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-200">
                  <Icon className={`size-3.5 ${iconColor}`} />
                  <span>{label}</span>
                </label>
                <input
                  {...register(name, {
                    setValueAs: (v) =>
                      v === "" || v === undefined || v === null
                        ? null
                        : parseTokenLimitInput(String(v)),
                  })}
                  type="text"
                  inputMode="decimal"
                  placeholder={placeholder}
                  className="w-full rounded-xl border border-gray-200 dark:border-white/10 px-3.5 py-2.5 text-sm bg-gray-50 dark:bg-gray-900/60 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
                {fieldError && (
                  <p className="mt-1 text-xs text-red-500">{fieldError.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {description} (Current limit:{" "}
                  {currentLimit ? `${formatNumber(currentLimit)} tokens` : "Unlimited"})
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl border border-gray-200 dark:border-white/10 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {isLoading ? "Saving..." : "Save Limits"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
