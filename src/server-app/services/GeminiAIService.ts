import { GoogleGenerativeAI } from "@google/generative-ai";
import type {
  IAIService,
  AIQueryResult,
} from "../../domain/services/IAIService.js";

/**
 * Implementation of IAIService using Google's Gemini AI.
 * Provides natural language query processing with function calling capabilities.
 */
export class GeminiAIService implements IAIService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  /**
   * Creates a new GeminiAIService instance.
   * @param apiKey - Google Gemini API key for authentication
   */
  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error("Gemini API key is required");
    }

    this.genAI = new GoogleGenerativeAI(apiKey);

    // Configure the model with function calling enabled
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
    });
  }

  /**
   * Tool/function declarations for Gemini function calling.
   * Defines the available WMS query tools that the AI can invoke.
   */
  private getToolDeclarations() {
    return [
      {
        name: "queryTodaysSales",
        description:
          "Get all sales transactions that occurred today, including revenue totals. Use this when the user asks about today's sales, revenue, or transactions.",
        parameters: {
          type: "object",
          properties: {},
          required: [],
        },
      },
      {
        name: "queryProductStock",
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
      },
      {
        name: "queryLongestStockedProducts",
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
      },
      {
        name: "queryCustomerDeliveries",
        description:
          "Get all customer deliveries/sales for a specific date. Use this when the user asks about deliveries, shipments, or sales on a particular date.",
        parameters: {
          type: "object",
          properties: {
            date: {
              type: "string",
              description: "Date in ISO format (YYYY-MM-DD)",
            },
          },
          required: ["date"],
        },
      },
      {
        name: "queryTheDatabase",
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
      },
    ];
  }

  /**
   * Processes a natural language query using Gemini AI.
   * The AI will analyze the query and determine which tools (if any) to call.
   *
   * @param userMessage - The user's question or request
   * @param conversationHistory - Optional array of previous messages in the conversation
   * @returns AI-generated result including response and any tool calls
   */
  async query(
    userMessage: string,
    conversationHistory?: Array<{ role: string; content: string }>
  ): Promise<AIQueryResult> {
    try {
      // Build the conversation context
      const messages = [];

      // Add system context
      const systemContext = `You are an intelligent assistant for a Warehouse Management System (WMS). 
You help users query and analyze warehouse data including products, inventory, sales, customers, and deliveries.
You have access to several tools/functions that can retrieve specific data from the system.
When a user asks a question, determine if you need to call any tools to answer it, or if you can respond directly.
Be helpful, concise, and accurate in your responses.`;

      // Add conversation history if provided
      if (conversationHistory && conversationHistory.length > 0) {
        messages.push(...conversationHistory);
      }

      // Add the current user message
      messages.push({
        role: "user",
        content: `${systemContext}\n\nUser question: ${userMessage}`,
      });

      // Call Gemini with function calling enabled
      const chat = this.model.startChat({
        tools: [{ functionDeclarations: this.getToolDeclarations() }],
        history: conversationHistory || [],
      });

      const result = await chat.sendMessage(userMessage);
      const response = result.response;

      // Check if the model returned function calls
      const functionCalls = response.functionCalls();

      if (functionCalls && functionCalls.length > 0) {
        // Extract tool calls from the response
        const toolCalls = functionCalls.map((fc: any) => ({
          name: fc.name,
          arguments: fc.args || {},
        }));

        return {
          response:
            response.text() ||
            "I need to execute some queries to answer your question.",
          toolCalls: toolCalls,
          data: null,
        };
      }

      // No function calls - return the conversational response
      return {
        response: response.text(),
        data: null,
      };
    } catch (error) {
      console.error("Error processing AI query:", error);

      // Handle rate limiting or API errors gracefully
      if (error instanceof Error) {
        if (error.message.includes("429") || error.message.includes("quota")) {
          throw new Error(
            "AI service rate limit exceeded. Please try again later."
          );
        }
        if (
          error.message.includes("401") ||
          error.message.includes("API key")
        ) {
          throw new Error("Invalid API key. Please check your configuration.");
        }
      }

      throw new Error(
        `Failed to process AI query: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }
}
