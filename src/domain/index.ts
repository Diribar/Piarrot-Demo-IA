/**
 * Domain Entities
 * Pure business objects with no dependencies
 */
export type { Product } from "./entities/Product.js";
export type { Inventory } from "./entities/Inventory.js";
export type { Sale } from "./entities/Sale.js";
export type { Customer } from "./entities/Customer.js";
export type { Warehouse } from "./entities/Warehouse.js";

/**
 * Service Interfaces
 * Contracts for external dependencies (database, AI)
 */
export type { IDatabaseService } from "./services/IDatabaseService.js";
export type { IAIService, AIQueryResult } from "./services/IAIService.js";

/**
 * Use Case Types
 * AI tool definitions and query handling contracts
 */
export type {
  ToolDefinition,
  QueryTodaysSalesTool,
  QueryTodaysSalesParams,
  QueryProductStockTool,
  QueryProductStockParams,
  QueryLongestStockedProductsTool,
  QueryLongestStockedProductsParams,
  QueryCustomerDeliveriesTool,
  QueryCustomerDeliveriesParams,
  QueryMonthlyProfitabilityTool,
  QueryMonthlyProfitabilityParams,
  WMSTools,
  ToolCallResult,
  ToolExecutionContext,
} from "./use-cases/types.js";

export type { IQueryHandler, QueryResult } from "./use-cases/QueryHandler.js";
export { QueryHandler } from "./use-cases/QueryHandler.js";
