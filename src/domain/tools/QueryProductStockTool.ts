import type { Tool } from "./base.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";
import type { Product } from "../entities/Product.js";
import type { InventoryWithWarehouse } from "../entities/Inventory.js";

/**
 * Parameters for query_product_stock tool.
 */
export interface QueryProductStockParams {
  /** Product ID to check stock for */
  productId?: string;
  /** SKU to check stock for */
  sku?: string;
}

/**
 * Result returned from query_product_stock tool.
 */
export interface QueryProductStockResult {
  product: Product;
  inventoryRecords: InventoryWithWarehouse[];
  totalQuantity: number;
}

/**
 * Tool for checking product stock levels across all warehouses.
 * Returns product details, inventory records, and total quantity.
 */
export const queryProductStockTool: Tool<
  QueryProductStockParams,
  QueryProductStockResult
> = {
  name: "query_product_stock",

  description:
    "Check the current stock/inventory level for a specific product across all warehouses. Use this when the user asks about stock levels, inventory, or product availability. Requires either productId or sku.",

  parameters: {
    type: "object",
    properties: {
      productId: {
        type: "string",
        description: "The unique product identifier",
      },
      sku: {
        type: "string",
        description: "The Stock Keeping Unit (SKU) of the product",
      },
    },
    required: [],
  },

  async execute(params, databaseService) {
    const productId = params.productId || params.sku;

    if (!productId) {
      throw new Error("Product ID or SKU is required");
    }

    // Fetch product details
    const product = await databaseService.getProductById(productId);

    if (!product) {
      throw new Error(`Product with ID/SKU "${productId}" not found`);
    }

    // Fetch inventory records for the product
    const inventoryRecords = await databaseService.getInventoryByProductId(
      product.id
    );

    // Aggregate total quantity across all warehouses
    const totalQuantity = inventoryRecords.reduce(
      (sum, inv) => sum + inv.quantity,
      0
    );

    // Return raw data
    return {
      product,
      inventoryRecords,
      totalQuantity,
    };
  },
};
