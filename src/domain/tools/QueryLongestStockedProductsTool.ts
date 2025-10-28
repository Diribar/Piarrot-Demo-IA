import type { Tool } from "./base.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";
import type { Product } from "../entities/Product.js";

/**
 * Parameters for query_longest_stocked_products tool.
 */
export interface QueryLongestStockedProductsParams {
  /** Maximum number of products to return (default: 10) */
  limit?: number;
}

/**
 * Single product entry with its inventory information.
 */
export interface LongestStockedProduct {
  product: Product;
  lastRestocked: Date;
  quantity: number;
  warehouseId: string;
}

/**
 * Result returned from query_longest_stocked_products tool.
 */
export interface QueryLongestStockedProductsResult {
  products: LongestStockedProduct[];
  limit: number;
}

/**
 * Tool for getting products with the oldest stock.
 * Returns products that have been in stock the longest without being restocked.
 */
export const queryLongestStockedProductsTool: Tool<
  QueryLongestStockedProductsParams,
  QueryLongestStockedProductsResult
> = {
  name: "query_longest_stocked_products",

  description:
    "Get products that have been in stock the longest without being restocked. Use this when the user asks about old stock, stale inventory, or products that need attention.",

  parameters: {
    type: "object",
    properties: {
      limit: {
        type: "number",
        description: "Maximum number of products to return (default: 10)",
      },
    },
    required: [],
  },

  async execute(params, databaseService) {
    const limit = params.limit || 10;

    // Fetch products with oldest stock
    const inventoryWithProduct =
      await databaseService.getProductsWithOldestStock(limit);

    if (inventoryWithProduct.length === 0) {
      throw new Error("No products found with stock information");
    }

    // Return raw data
    return {
      products: inventoryWithProduct.map((item) => ({
        product: item.product,
        lastRestocked: item.lastRestocked,
        quantity: item.quantity,
        warehouseId: item.warehouseId,
      })),
      limit,
    };
  },
};
