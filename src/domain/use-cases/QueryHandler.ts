import type { IAIService } from "../services/IAIService.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";
import type { Sale } from "../entities/Sale.js";
import type { Product } from "../entities/Product.js";
import type { Inventory } from "../entities/Inventory.js";

/**
 * Result returned from processing a user query.
 * Contains the answer and optionally structured data with visualization hints.
 */
export interface QueryResult {
  /** The formatted answer to the user's question */
  answer: string;

  /** Optional structured data to display */
  data?: any;

  /** Optional hint for how to visualize the data */
  visualizationType?: "table" | "card" | "list";
}

/**
 * Query handler interface defining the contract for processing user questions.
 * This orchestrates the AI service and database operations to answer queries.
 */
export interface IQueryHandler {
  /**
   * Processes a natural language question about the warehouse management system.
   * @param userQuestion - The user's question in natural language
   * @returns Formatted answer with optional data and visualization type
   */
  handleQuery(userQuestion: string): Promise<QueryResult>;
}

/**
 * Implementation of the query handler that orchestrates AI and database services
 * to process natural language questions about the warehouse management system.
 *
 * This class:
 * - Accepts user questions in natural language
 * - Uses the AI service to determine intent and extract parameters
 * - Executes appropriate database queries based on AI tool calls
 * - Formats results for presentation with visualization hints
 */
export class QueryHandler implements IQueryHandler {
  constructor(
    private readonly aiService: IAIService,
    private readonly databaseService: IDatabaseService
  ) {}

  /**
   * Processes a natural language question by:
   * 1. Sending the question to the AI service
   * 2. Executing any tool calls returned by the AI
   * 3. Formatting the results with appropriate visualization type
   *
   * @param userQuestion - The user's question in natural language
   * @returns Formatted answer with optional data and visualization hints
   */
  async handleQuery(userQuestion: string): Promise<QueryResult> {
    try {
      // Step 1: Get AI response with potential tool calls
      const aiResult = await this.aiService.query(userQuestion);

      // Step 2: If AI didn't call any tools, return conversational response
      if (!aiResult.toolCalls || aiResult.toolCalls.length === 0) {
        return {
          answer: aiResult.response,
        };
      }

      // Step 3: Execute tool calls and format results
      // Note: For this implementation, we handle the first tool call
      // In a more advanced implementation, we could handle multiple tool calls
      const toolCall = aiResult.toolCalls[0];
      if (!toolCall) {
        return {
          answer: aiResult.response,
        };
      }

      const toolResult = await this.executeTool(
        toolCall.name,
        toolCall.arguments
      );

      // Step 4: Return formatted result
      return toolResult;
    } catch (error) {
      // Handle errors gracefully
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      return {
        answer: `I encountered an error while processing your question: ${errorMessage}`,
      };
    }
  }

  /**
   * Executes a specific tool based on its name and parameters.
   * Maps tool calls from the AI to appropriate database operations.
   *
   * @param toolName - Name of the tool to execute
   * @param args - Arguments for the tool
   * @returns Query result with formatted data
   */
  private async executeTool(
    toolName: string,
    args: Record<string, any>
  ): Promise<QueryResult> {
    switch (toolName) {
      case "query_todays_sales":
        return this.handleQueryTodaysSales();

      case "query_product_stock":
        return this.handleQueryProductStock(args);

      case "query_longest_stocked_products":
        return this.handleQueryLongestStockedProducts(args);

      case "query_customer_deliveries":
        return this.handleQueryCustomerDeliveries(args);

      case "query_monthly_profitability":
        return this.handleQueryMonthlyProfitability(args);

      default:
        return {
          answer: `Unknown tool: ${toolName}`,
        };
    }
  }

  /**
   * Handles the query_todays_sales tool call.
   * Gets all sales for the current date and calculates total revenue.
   */
  private async handleQueryTodaysSales(): Promise<QueryResult> {
    try {
      // Get today's date at midnight
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Fetch sales from database
      const sales = await this.databaseService.getSalesByDate(today);

      // Calculate total revenue
      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);

      // Format answer
      const answer = `Today's sales: ${
        sales.length
      } transaction(s) with a total revenue of $${totalRevenue.toFixed(2)}.`;

      return {
        answer,
        data: {
          sales,
          summary: {
            totalTransactions: sales.length,
            totalRevenue,
          },
        },
        visualizationType: "table",
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        answer: `Error fetching today's sales: ${errorMessage}`,
      };
    }
  }

  /**
   * Handles the query_product_stock tool call.
   * Gets product details and aggregates inventory across all warehouses.
   */
  private async handleQueryProductStock(
    args: Record<string, any>
  ): Promise<QueryResult> {
    try {
      const productId = args.productId || args.sku;

      if (!productId) {
        return {
          answer: "Please provide a product ID or SKU to check stock levels.",
        };
      }

      // Fetch product details
      const product = await this.databaseService.getProductById(productId);

      if (!product) {
        return {
          answer: `Product with ID/SKU "${productId}" not found.`,
        };
      }

      // Fetch inventory records for the product
      const inventoryRecords =
        await this.databaseService.getInventoryByProductId(product.id);

      // Aggregate total quantity across all warehouses
      const totalQuantity = inventoryRecords.reduce(
        (sum, inv) => sum + inv.quantity,
        0
      );

      // Format answer
      const answer = `Product "${product.name}" (SKU: ${product.sku}) has ${totalQuantity} unit(s) in stock across ${inventoryRecords.length} warehouse(s).`;

      return {
        answer,
        data: {
          product,
          inventoryRecords,
          totalQuantity,
        },
        visualizationType: "card",
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        answer: `Error fetching product stock: ${errorMessage}`,
      };
    }
  }

  /**
   * Handles the query_longest_stocked_products tool call.
   * Gets products with the oldest stock based on last restock date.
   */
  private async handleQueryLongestStockedProducts(
    args: Record<string, any>
  ): Promise<QueryResult> {
    try {
      const limit = args.limit || 10;

      // Fetch products with oldest stock
      const productsWithStock =
        await this.databaseService.getProductsWithOldestStock(limit);

      if (productsWithStock.length === 0) {
        return {
          answer: "No products found with stock information.",
        };
      }

      // Format answer
      const answer = `Found ${
        productsWithStock.length
      } product(s) with the oldest stock. The oldest is "${
        productsWithStock[0]?.product.name
      }" last restocked on ${productsWithStock[0]?.inventory.lastRestocked.toLocaleDateString()}.`;

      return {
        answer,
        data: productsWithStock.map((item) => ({
          product: item.product,
          lastRestocked: item.inventory.lastRestocked,
          quantity: item.inventory.quantity,
          warehouseId: item.inventory.warehouseId,
        })),
        visualizationType: "table",
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        answer: `Error fetching longest stocked products: ${errorMessage}`,
      };
    }
  }

  /**
   * Handles the query_customer_deliveries tool call.
   * Gets all customer deliveries for a specific date.
   */
  private async handleQueryCustomerDeliveries(
    args: Record<string, any>
  ): Promise<QueryResult> {
    try {
      const dateStr = args.date;

      if (!dateStr) {
        return {
          answer: "Please provide a date to query customer deliveries.",
        };
      }

      // Parse date from ISO string
      const date = new Date(dateStr);

      if (isNaN(date.getTime())) {
        return {
          answer: `Invalid date format: ${dateStr}. Please use ISO format (YYYY-MM-DD).`,
        };
      }

      // Fetch customer deliveries
      const customerDeliveries =
        await this.databaseService.getCustomerDeliveriesByDate(date);

      if (customerDeliveries.length === 0) {
        return {
          answer: `No deliveries found for ${date.toLocaleDateString()}.`,
        };
      }

      // Calculate totals
      const totalDeliveries = customerDeliveries.reduce(
        (sum, cd) => sum + cd.sales.length,
        0
      );

      // Format answer
      const answer = `On ${date.toLocaleDateString()}, there are ${totalDeliveries} deliverie(s) to ${
        customerDeliveries.length
      } customer(s).`;

      return {
        answer,
        data: customerDeliveries.map((cd) => ({
          customer: cd.customer,
          sales: cd.sales,
          totalSales: cd.sales.length,
          totalRevenue: cd.sales.reduce((sum, sale) => sum + sale.amount, 0),
        })),
        visualizationType: "list",
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        answer: `Error fetching customer deliveries: ${errorMessage}`,
      };
    }
  }

  /**
   * Handles the query_monthly_profitability tool call.
   * Calculates total revenue for a specific month.
   */
  private async handleQueryMonthlyProfitability(
    args: Record<string, any>
  ): Promise<QueryResult> {
    try {
      const year = args.year;
      const month = args.month;

      if (!year || !month) {
        return {
          answer: "Please provide both year and month to query profitability.",
        };
      }

      // Validate month range
      if (month < 1 || month > 12) {
        return {
          answer: `Invalid month: ${month}. Month must be between 1 and 12.`,
        };
      }

      // Fetch monthly revenue
      const revenue = await this.databaseService.getMonthlyRevenue(year, month);

      // Calculate profitability (assume 30% margin for demo)
      const profitMargin = 0.3;
      const profit = revenue * profitMargin;

      // Format month name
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
      const monthName = monthNames[month - 1];

      // Format answer
      const answer = `For ${monthName} ${year}: Revenue = $${revenue.toFixed(
        2
      )}, Estimated Profit (30% margin) = $${profit.toFixed(2)}.`;

      return {
        answer,
        data: {
          year,
          month,
          monthName,
          revenue,
          profit,
          profitMargin,
        },
        visualizationType: "card",
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        answer: `Error calculating monthly profitability: ${errorMessage}`,
      };
    }
  }
}
