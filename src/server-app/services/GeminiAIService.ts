import { GoogleGenerativeAI } from "@google/generative-ai";
import type {
  IAIService,
  AIQueryResult,
} from "../../domain/services/IAIService.js";
import { getGeminiToolDeclarations } from "../../domain/tools/index.js";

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
   * Uses the centralized tool registry from the domain layer.
   */
  private getToolDeclarations() {
    return getGeminiToolDeclarations();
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
