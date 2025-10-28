import {
  GoogleGenerativeAI,
  GenerativeModel,
  type FunctionDeclaration,
} from "@google/generative-ai";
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
  private model: GenerativeModel;

  /**
   * Creates a new GeminiAIService instance.
   * @param apiKey - Google Gemini API key for authentication
   */
  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error("Gemini API key is required");
    }

    this.genAI = new GoogleGenerativeAI(apiKey);

    // Configure the model with function calling enabled and system instructions
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: `You are an intelligent assistant for a Warehouse Management System (WMS). 
You help users query and analyze warehouse data including products, inventory, sales, customers, and deliveries.
You have access to several tools/functions that can retrieve specific data from the system.
When a user asks a question, determine if you need to call any tools to answer it, or if you can respond directly.
Be helpful, concise, and accurate in your responses.`,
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
   * Transforms conversation history from the generic format to Gemini's expected format.
   * Includes ALL messages from the conversation history.
   * Properly handles tool results by converting them to function response format.
   *
   * @param history - Conversation history in generic format
   * @returns History formatted for Gemini API
   */
  private transformConversationHistory(
    history: Array<{ role: string; content: string }>
  ): Array<{ role: "user" | "model"; parts: any[] }> {
    const result: Array<{ role: "user" | "model"; parts: any[] }> = [];

    for (const msg of history) {
      if (msg.role === "user") {
        result.push({
          role: "user",
          parts: [{ text: msg.content }],
        });
      } else if (msg.role === "assistant") {
        result.push({
          role: "model",
          parts: [{ text: msg.content }],
        });
      } else if (msg.role === "tool") {
        // Tool results should be sent as user messages with function response parts
        try {
          const toolResults = JSON.parse(msg.content);
          const functionResponseParts = toolResults.map((tr: any) => ({
            functionResponse: {
              name: tr.toolName,
              response: tr.result,
            },
          }));

          result.push({
            role: "user",
            parts: functionResponseParts,
          });
        } catch (error) {
          // If parsing fails, send as plain text
          result.push({
            role: "user",
            parts: [{ text: msg.content }],
          });
        }
      }
    }

    return result;
  }

  /**
   * Processes a natural language query using Gemini AI.
   * The AI will analyze the query and determine which tools (if any) to call.
   *
   * @param userMessage - The user's question or request (not used when conversationHistory is provided)
   * @param conversationHistory - Optional array of previous messages in the conversation
   * @returns AI-generated result including response and any tool calls
   */
  async query(
    userMessage: string,
    conversationHistory?: Array<{ role: string; content: string }>
  ): Promise<AIQueryResult> {
    try {
      // Transform conversation history to Gemini's expected format
      const contents = this.transformConversationHistory(
        conversationHistory || []
      );

      // Use generateContent with the full conversation history
      const result = await this.model.generateContent({
        contents: contents,
        tools: [
          {
            functionDeclarations:
              this.getToolDeclarations() as FunctionDeclaration[],
          },
        ],
      });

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
