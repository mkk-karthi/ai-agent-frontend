import z from "zod";
import { DEFAULT_FRONTEND_CONFIG } from "../hooks/useAppConfig";

export const providerSchema = z
  .object({
    token: z.string().transform((v) => v.trim()),
    status: z.enum(["ACTIVE", "INACTIVE"]),
  })
  .partial()
  .refine((data) => Object.values(data).some((val) => val !== undefined && val), {
    message: "Either token or status must be provided",
    path: ["token"],
  });

const defaultMinTokens = DEFAULT_FRONTEND_CONFIG.ai?.defaultMaxTokens ?? 4096;

export const providerTokenLimitSchema = z
  .object({
    maxHourlyTokens: z.number().int().nonnegative().min(defaultMinTokens).nullable(),
    maxDailyTokens: z.number().int().nonnegative().min(defaultMinTokens).nullable(),
    maxMonthlyTokens: z.number().int().min(defaultMinTokens).nonnegative().nullable(),
  })
  .partial()
  .refine((data) => Object.values(data).some((val) => val !== undefined && val !== null), {
    message: "At least one field must be provided",
    path: ["maxHourlyTokens"],
  })
  .superRefine((data, ctx) => {
    const hourly = data.maxHourlyTokens;
    const daily = data.maxDailyTokens;
    const monthly = data.maxMonthlyTokens;

    const hasHourly = typeof hourly === "number" && hourly > 0;
    const hasDaily = typeof daily === "number" && daily > 0;
    const hasMonthly = typeof monthly === "number" && monthly > 0;

    // At least one field required
    if (!hasHourly && !hasDaily && !hasMonthly) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one token limit (hourly, daily, or monthly) is required",
        path: ["maxHourlyTokens"],
      });
      return;
    }

    // Hourly <= Daily and Daily <= Hourly * 24
    if (hasHourly && hasDaily) {
      if (daily < hourly) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Daily limit must be greater than or equal to hourly limit",
          path: ["maxDailyTokens"],
        });
      } else if (daily > hourly * 24) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Daily limit cannot exceed ${(hourly * 24).toLocaleString()}`,
          path: ["maxDailyTokens"],
        });
      }
    }

    // Daily <= Monthly and Monthly <= Daily * 30
    if (hasDaily && hasMonthly) {
      if (monthly < daily) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Monthly limit must be greater than or equal to daily limit",
          path: ["maxMonthlyTokens"],
        });
      } else if (monthly > daily * 30) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Monthly limit cannot exceed ${(daily * 30).toLocaleString()}`,
          path: ["maxMonthlyTokens"],
        });
      }
    }

    // Hourly <= Monthly and Monthly <= Hourly * 24 * 30 (when Daily is NOT set)
    if (hasHourly && hasMonthly && !hasDaily) {
      if (monthly < hourly) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Monthly limit must be greater than or equal to hourly limit",
          path: ["maxMonthlyTokens"],
        });
      } else if (monthly > hourly * 24 * 30) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Monthly limit cannot exceed ${(hourly * 24 * 30).toLocaleString()}`,
          path: ["maxMonthlyTokens"],
        });
      }
    }
  });

export type providerInput = z.infer<typeof providerSchema>;
export type providerTokenLimitInput = z.infer<typeof providerTokenLimitSchema>;
