import type { IAIService } from "../services/IAIService.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";
import type { Sale } from "../entities/Sale.js";
import type { Product } from "../entities/Product.js";
import type { Inventory } from "../entities/Inventory.js";

/**
 * Represents a message in the conversation history.
 */
export interface ConversationMessage {
  /** The role of the message sender */
  role: "user" | "assistant" | "tool";

  /** The content of the message */
  content: string;
}

/**
 * Result returned from processing a user query.
 * Contains the AI-generated answer and optionally structured data with visualization hints.
 */
export interface QueryResult {
  /** The AI-generated answer to the user's question */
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
   * 1. Maintaining a conversation history
   * 2. Sending the question to the AI service
   * 3. Executing all tool calls returned by the AI
   * 4. Passing tool results back to the AI for final answer generation
   * 5. Looping until AI provides a final answer (up to max iterations)
   *
   * @param userQuestion - The user's question in natural language
   * @returns AI-generated answer with optional data and visualization hints
   */
  async handleQuery(userQuestion: string): Promise<QueryResult> {
    try {
      const conversationHistory: ConversationMessage[] = [];
      const maxIterations = 5;
      let iteration = 0;

      // Add initial user message to history
      conversationHistory.push({
        role: "user",
        content: userQuestion,
      });

      while (iteration < maxIterations) {
        // Step 1: Get AI response with potential tool calls
        const aiResult = await this.aiService.query(
          userQuestion,
          conversationHistory
        );

        // Step 2: Add AI response to conversation history
        conversationHistory.push({
          role: "assistant",
          content: aiResult.response,
        });

        // Step 3: Check if AI made any tool calls
        if (!aiResult.toolCalls || aiResult.toolCalls.length === 0) {
          // No more tools needed, return final answer
          return {
            answer: aiResult.response,
          };
        }

        // Step 4: Execute ALL tool calls and collect results
        const toolResults = await this.executeAllTools(aiResult.toolCalls);

        // Step 5: Add tool results to conversation history as context for next iteration
        conversationHistory.push({
          role: "tool",
          content: JSON.stringify(toolResults, null, 2),
        });

        iteration++;
      }

      // Max iterations reached - return last response with warning
      return {
        answer:
          "I apologize, but I couldn't complete the request within the allowed number of steps. Please try rephrasing your question or breaking it into smaller parts.",
      };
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
   * Executes all tool calls in parallel and aggregates their results.
   * Each tool result includes the tool name and the data returned.
   *
   * @param toolCalls - Array of tool calls from the AI
   * @returns Array of tool results with tool name and data
   */
  private async executeAllTools(
    toolCalls: Array<{ name: string; arguments: Record<string, any> }>
  ): Promise<Array<{ toolName: string; result: any }>> {
    // Execute all tools in parallel
    const toolPromises = toolCalls.map(async (toolCall) => {
      try {
        const result = await this.executeTool(
          toolCall.name,
          toolCall.arguments
        );
        return {
          toolName: toolCall.name,
          result,
        };
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        return {
          toolName: toolCall.name,
          result: { error: errorMessage },
        };
      }
    });

    return Promise.all(toolPromises);
  }

  /**
   * Executes a specific tool based on its name and parameters.
   * Maps tool calls from the AI to appropriate database operations.
   * Returns only raw data without formatting.
   *
   * @param toolName - Name of the tool to execute
   * @param args - Arguments for the tool
   * @returns Raw data from the tool execution
   */
  private async executeTool(
    toolName: string,
    args: Record<string, any>
  ): Promise<any> {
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
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  /**
   * Handles the query_todays_sales tool call.
   * Gets all sales for the current date and calculates total revenue.
   * Returns raw data for AI to format.
   */
  private async handleQueryTodaysSales(): Promise<any> {
    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch sales from database
    const sales = await this.databaseService.getSalesByDate(today);

    // Calculate total revenue
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);

    // Return raw data
    return {
      sales,
      summary: {
        totalTransactions: sales.length,
        totalRevenue,
        date: today.toISOString(),
      },
    };
  }

  /**
   * Handles the query_product_stock tool call.
   * Gets product details and aggregates inventory across all warehouses.
   * Returns raw data for AI to format.
   */
  private async handleQueryProductStock(
    args: Record<string, any>
  ): Promise<any> {
    const productId = args.productId || args.sku;

    if (!productId) {
      throw new Error("Product ID or SKU is required");
    }

    // Fetch product details
    const product = await this.databaseService.getProductById(productId);

    if (!product) {
      throw new Error(`Product with ID/SKU "${productId}" not found`);
    }

    // Fetch inventory records for the product
    const inventoryRecords = await this.databaseService.getInventoryByProductId(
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
  }

  /**
   * Handles the query_longest_stocked_products tool call.
   * Gets products with the oldest stock based on last restock date.
   * Returns raw data for AI to format.
   */
  private async handleQueryLongestStockedProducts(
    args: Record<string, any>
  ): Promise<any> {
    const limit = args.limit || 10;

    // Fetch products with oldest stock
    const inventoryWithProduct =
      await this.databaseService.getProductsWithOldestStock(limit);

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
  }

  /**
   * Handles the query_customer_deliveries tool call.
   * Gets all customer deliveries for a specific date.
   * Returns raw data for AI to format.
   */
  private async handleQueryCustomerDeliveries(
    args: Record<string, any>
  ): Promise<any> {
    const dateStr = args.date;

    if (!dateStr) {
      throw new Error("Date is required to query customer deliveries");
    }

    // Parse date from ISO string
    const date = new Date(dateStr);

    if (isNaN(date.getTime())) {
      throw new Error(
        `Invalid date format: ${dateStr}. Please use ISO format (YYYY-MM-DD)`
      );
    }

    // Fetch customer deliveries
    const customerDeliveries =
      await this.databaseService.getCustomerDeliveriesByDate(date);

    if (customerDeliveries.length === 0) {
      throw new Error(`No deliveries found for ${date.toISOString()}`);
    }

    // Return raw data
    return {
      date: date.toISOString(),
      deliveries: customerDeliveries.map((cd) => ({
        customer: cd.customer,
        sales: cd.sales,
        totalSales: cd.sales.length,
        totalRevenue: cd.sales.reduce((sum, sale) => sum + sale.amount, 0),
      })),
      summary: {
        totalCustomers: customerDeliveries.length,
        totalDeliveries: customerDeliveries.reduce(
          (sum, cd) => sum + cd.sales.length,
          0
        ),
      },
    };
  }

  /**
   * Handles the query_monthly_profitability tool call.
   * Calculates total revenue for a specific month.
   * Returns raw data for AI to format.
   */
  private async handleQueryMonthlyProfitability(
    args: Record<string, any>
  ): Promise<any> {
    const year = args.year;
    const month = args.month;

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
    const revenue = await this.databaseService.getMonthlyRevenue(year, month);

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
    const monthName = monthNames[month - 1];

    // Return raw data
    return {
      year,
      month,
      monthName,
      revenue,
      profit,
      profitMargin,
    };
  }
}
