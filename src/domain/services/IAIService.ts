/**
 * Result returned from an AI query.
 * Contains the AI's response and optionally tool calls or structured data.
 */
export interface AIQueryResult {
  /** The AI's text response to the query */
  response: string;

  /** Optional array of tool/function calls made by the AI */
  toolCalls?: Array<{
    name: string;
    arguments: Record<string, any>;
  }>;

  /** Optional structured data returned from tool execution */
  data?: any;
}

/**
 * AI service interface defining operations for AI-powered querying.
 * This interface establishes the contract for AI interactions without
 * coupling the domain layer to any specific AI provider implementation.
 */
export interface IAIService {
  /**
   * Processes a natural language query using AI.
   * @param userMessage - The user's question or request
   * @param conversationHistory - Optional array of previous messages in the conversation
   * @returns AI-generated result including response and any tool calls
   */
  query(
    userMessage: string,
    conversationHistory?: Array<{ role: string; content: string }>
  ): Promise<AIQueryResult>;
}
