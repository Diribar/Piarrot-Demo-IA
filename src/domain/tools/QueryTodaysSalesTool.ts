import type { Tool } from "./base.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";
import type { SaleWithRelations } from "../entities/Sale.js";

/**
 * Parameters for query_todays_sales tool.
 * No parameters needed as it queries the current date.
 */
export interface QueryTodaysSalesParams {
  // No parameters
}

/**
 * Result returned from query_todays_sales tool.
 */
export interface QueryTodaysSalesResult {
  sales: SaleWithRelations[];
  summary: {
    totalTransactions: number;
    totalRevenue: number;
    date: string;
  };
}

/**
 * Tool for querying today's sales transactions.
 * Returns all sales that occurred on the current date with revenue totals.
 */
export const queryTodaysSalesTool: Tool<
  QueryTodaysSalesParams,
  QueryTodaysSalesResult
> = {
  name: "query_todays_sales",

  description:
    "Get all sales transactions that occurred today, including revenue totals. Use this when the user asks about today's sales, revenue, or transactions.",

  parameters: {
    type: "object",
    properties: {},
    required: [],
  },

  async execute(params, databaseService) {
    console.log(`      📅 [query_todays_sales] Querying today's sales...`);

    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log(
      `      📅 [query_todays_sales] Target date: ${today.toISOString()}`
    );

    // Fetch sales from database
    const sales = await databaseService.getSalesByDate(today);

    console.log(`      📅 [query_todays_sales] Found ${sales.length} sales`);

    // Calculate total revenue
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);

    console.log(
      `      📅 [query_todays_sales] Total revenue: $${totalRevenue.toFixed(2)}`
    );

    // Return raw data
    return {
      sales,
      summary: {
        totalTransactions: sales.length,
        totalRevenue,
        date: today.toISOString(),
      },
    };
  },
};
