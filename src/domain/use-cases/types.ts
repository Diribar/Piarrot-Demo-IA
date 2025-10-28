/**
 * Generic tool definition structure for AI function calling.
 * Defines the schema for tools that can be invoked by the AI.
 */
export interface ToolDefinition<TParams = Record<string, any>> {
  /** Unique name identifier for the tool */
  name: string;

  /** Human-readable description of what the tool does */
  description: string;

  /** JSON Schema definition of the tool's parameters */
  parameters: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
}

/**
 * Parameters for querying today's sales.
 * No parameters needed as it queries the current date.
 */
export type QueryTodaysSalesParams = Record<string, never>;

/**
 * Tool definition for querying sales that occurred today.
 */
export interface QueryTodaysSalesTool
  extends ToolDefinition<QueryTodaysSalesParams> {
  name: "query_todays_sales";
  description: "Get all sales transactions that occurred today";
  parameters: {
    type: "object";
    properties: Record<string, never>;
    required: [];
  };
}

/**
 * Parameters for querying product stock levels.
 */
export interface QueryProductStockParams {
  /** Product ID or SKU to check stock for */
  productId?: string;
  sku?: string;
}

/**
 * Tool definition for checking product stock levels.
 */
export interface QueryProductStockTool
  extends ToolDefinition<QueryProductStockParams> {
  name: "query_product_stock";
  description: "Check the current stock level of a product by product ID or SKU";
  parameters: {
    type: "object";
    properties: {
      productId: {
        type: "string";
        description: "The unique product identifier";
      };
      sku: {
        type: "string";
        description: "The Stock Keeping Unit (SKU) of the product";
      };
    };
    required: [];
  };
}

/**
 * Parameters for querying products with the oldest stock.
 */
export interface QueryLongestStockedProductsParams {
  /** Maximum number of products to return (default: 10) */
  limit: number;
}

/**
 * Tool definition for getting products that have been in stock the longest.
 */
export interface QueryLongestStockedProductsTool
  extends ToolDefinition<QueryLongestStockedProductsParams> {
  name: "query_longest_stocked_products";
  description: "Get products with the oldest stock based on last restock date";
  parameters: {
    type: "object";
    properties: {
      limit: {
        type: "number";
        description: "Maximum number of products to return";
        default: 10;
      };
    };
    required: [];
  };
}

/**
 * Parameters for querying customer deliveries on a specific date.
 */
export interface QueryCustomerDeliveriesParams {
  /** Date in ISO format (YYYY-MM-DD) */
  date: string;
}

/**
 * Tool definition for getting customer deliveries on a specific date.
 */
export interface QueryCustomerDeliveriesTool
  extends ToolDefinition<QueryCustomerDeliveriesParams> {
  name: "query_customer_deliveries";
  description: "Get all customer deliveries (sales) for a specific date";
  parameters: {
    type: "object";
    properties: {
      date: {
        type: "string";
        description: "Date in ISO format (YYYY-MM-DD)";
      };
    };
    required: ["date"];
  };
}

/**
 * Parameters for querying monthly profitability.
 */
export interface QueryMonthlyProfitabilityParams {
  /** Year (e.g., 2025) */
  year: number;

  /** Month (1-12) */
  month: number;
}

/**
 * Tool definition for calculating monthly profitability/revenue.
 */
export interface QueryMonthlyProfitabilityTool
  extends ToolDefinition<QueryMonthlyProfitabilityParams> {
  name: "query_monthly_profitability";
  description: "Calculate the total revenue/profitability for a specific month";
  parameters: {
    type: "object";
    properties: {
      year: {
        type: "number";
        description: "The year (e.g., 2025)";
      };
      month: {
        type: "number";
        description: "The month (1-12)";
      };
    };
    required: ["year", "month"];
  };
}

/**
 * Union type of all available WMS tools for AI function calling.
 */
export type WMSTools =
  | QueryTodaysSalesTool
  | QueryProductStockTool
  | QueryLongestStockedProductsTool
  | QueryCustomerDeliveriesTool
  | QueryMonthlyProfitabilityTool;

/**
 * Result of executing a tool call.
 * Contains the tool name, success status, resulting data, and optional error.
 */
export interface ToolCallResult {
  /** Name of the tool that was executed */
  toolName: string;

  /** Whether the tool execution succeeded */
  success: boolean;

  /** Data returned by the tool execution */
  data?: any;

  /** Error message if the tool execution failed */
  error?: string;
}

/**
 * Context needed for tool execution.
 * Contains references to services required during tool execution.
 */
export interface ToolExecutionContext {
  /** Database service reference for data access */
  databaseService: IDatabaseService;
}

// Import the database service interface for type reference
import type { IDatabaseService } from "../services/IDatabaseService.js";
