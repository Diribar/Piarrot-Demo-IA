import type { Tool } from "./base.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";

/**
 * Parameters for query_monthly_profitability tool.
 */
export interface QueryMonthlyProfitabilityParams {
  /** Year (e.g., 2025) */
  year: number;
  /** Month (1-12) */
  month: number;
}

/**
 * Result returned from query_monthly_profitability tool.
 */
export interface QueryMonthlyProfitabilityResult {
  year: number;
  month: number;
  monthName: string;
  revenue: number;
  profit: number;
  profitMargin: number;
}

/**
 * Tool for calculating monthly profitability and revenue.
 * Returns revenue, profit, and profitability metrics for a specific month.
 */
export const queryMonthlyProfitabilityTool: Tool<
  QueryMonthlyProfitabilityParams,
  QueryMonthlyProfitabilityResult
> = {
  name: "query_monthly_profitability",

  description:
    "Calculate revenue and profitability for a specific month. Use this when the user asks about monthly revenue, sales totals, or profitability for a given month.",

  parameters: {
    type: "object",
    properties: {
      year: {
        type: "number",
        description: "Year (e.g., 2025)",
      },
      month: {
        type: "number",
        description: "Month number (1-12)",
      },
    },
    required: ["year", "month"],
  },

  async execute(params, databaseService) {
    const year = params.year;
    const month = params.month;

    if (!year || !month) {
      throw new Error(
        "Both year and month are required to query profitability"
      );
    }

    // Validate month range
    if (month < 1 || month > 12) {
      throw new Error(
        `Invalid month: ${month}. Month must be between 1 and 12`
      );
    }

    // Fetch monthly revenue
    const revenue = await databaseService.getMonthlyRevenue(year, month);

    // Calculate profitability (assume 30% margin for demo)
    const profitMargin = 0.3;
    const profit = revenue * profitMargin;

    // Month names
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const monthName = monthNames[month - 1] || "Unknown";

    // Return raw data
    return {
      year,
      month,
      monthName,
      revenue,
      profit,
      profitMargin,
    };
  },
};
