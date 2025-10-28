import type { IAIService } from "../services/IAIService.js";
import type { IDatabaseService } from "../services/IDatabaseService.js";
import { createToolRegistry } from "../tools/index.js";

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
  private readonly toolRegistry = createToolRegistry();

  /**
   * Returns the base system prompt for the AI assistant.
   * This defines the AI's role, capabilities, and behavior guidelines.
   */
  static getSystemPrompt(): string {
    return `You are an intelligent assistant for a Warehouse Management System (WMS). 
You help users query and analyze warehouse data including products, inventory, sales, customers, and deliveries.
You have access to several tools/functions that can retrieve specific data from the system.
When a user asks a question, determine if you need to call any tools to answer it, or if you can respond directly.
Be helpful, concise, and accurate in your responses.`;
  }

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
      console.log("\n" + "=".repeat(80));
      console.log("🤖 [QueryHandler] Starting query processing");
      console.log("📝 User Question:", userQuestion);
      console.log("=".repeat(80));

      const conversationHistory: ConversationMessage[] = [];
      const maxIterations = 5;
      let iteration = 0;

      // Add initial user message to history
      conversationHistory.push({
        role: "user",
        content: userQuestion,
      });

      while (iteration < maxIterations) {
        console.log(`\n${"─".repeat(80)}`);
        console.log(
          `🔄 [QueryHandler] Iteration ${iteration + 1}/${maxIterations}`
        );
        console.log(`${"─".repeat(80)}`);

        // Step 1: Get AI response with potential tool calls
        console.log("🧠 [QueryHandler] Sending query to AI service...");
        const aiResult = await this.aiService.query(
          userQuestion,
          conversationHistory
        );

        console.log("📤 [QueryHandler] AI Response received:");
        console.log(
          "   Response:",
          aiResult.response.substring(0, 200) +
            (aiResult.response.length > 200 ? "..." : "")
        );
        console.log("   Tool Calls:", aiResult.toolCalls?.length || 0);

        // Step 2: Add AI response to conversation history
        conversationHistory.push({
          role: "assistant",
          content: aiResult.response,
        });

        // Step 3: Check if AI made any tool calls
        if (!aiResult.toolCalls || aiResult.toolCalls.length === 0) {
          // No more tools needed, return final answer
          console.log(
            "\n✅ [QueryHandler] No tool calls needed - returning final answer"
          );
          console.log("=".repeat(80) + "\n");
          return {
            answer: aiResult.response,
          };
        }

        console.log(
          `🔧 [QueryHandler] AI requested ${aiResult.toolCalls.length} tool call(s):`
        );
        aiResult.toolCalls.forEach((tc, idx) => {
          console.log(
            `   ${idx + 1}. ${tc.name}(${JSON.stringify(tc.arguments)})`
          );
        });

        // Step 4: Execute ALL tool calls and collect results
        const toolResults = await this.executeAllTools(aiResult.toolCalls);

        console.log("📊 [QueryHandler] Tool execution completed:");
        toolResults.forEach((tr, idx) => {
          console.log(
            `   ${idx + 1}. ${tr.toolName}: ${
              tr.result.error ? "❌ Error" : "✓ Success"
            }`
          );
        });

        // Step 5: Add tool results to conversation history as context for next iteration
        conversationHistory.push({
          role: "tool",
          content: JSON.stringify(toolResults, null, 2),
        });

        iteration++;
      }

      // Max iterations reached - return last response with warning
      console.log("\n⚠️ [QueryHandler] Max iterations reached");
      console.log("=".repeat(80) + "\n");
      return {
        answer:
          "I apologize, but I couldn't complete the request within the allowed number of steps. Please try rephrasing your question or breaking it into smaller parts.",
      };
    } catch (error) {
      // Handle errors gracefully
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      console.log("\n❌ [QueryHandler] Error occurred:", errorMessage);
      console.log("=".repeat(80) + "\n");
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
    console.log(
      `\n🔧 [QueryHandler] Executing ${toolCalls.length} tool(s) in parallel...`
    );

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
        console.log(
          `❌ [QueryHandler] Tool ${toolCall.name} failed:`,
          errorMessage
        );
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
   * Uses the tool registry to look up and execute the appropriate tool.
   *
   * @param toolName - Name of the tool to execute
   * @param args - Arguments for the tool
   * @returns Raw data from the tool execution
   */
  private async executeTool(
    toolName: string,
    args: Record<string, any>
  ): Promise<any> {
    console.log(
      `   🔨 [Tool:${toolName}] Starting execution with args:`,
      JSON.stringify(args)
    );

    const tool = this.toolRegistry.get(toolName);

    if (!tool) {
      console.log(`   ❌ [Tool:${toolName}] Tool not found in registry`);
      throw new Error(`Unknown tool: ${toolName}`);
    }

    const startTime = Date.now();

    // Execute tool with database service
    const result = await tool.execute(args, this.databaseService);

    const duration = Date.now() - startTime;
    console.log(`   ✅ [Tool:${toolName}] Completed in ${duration}ms`);

    return result;
  }
}
