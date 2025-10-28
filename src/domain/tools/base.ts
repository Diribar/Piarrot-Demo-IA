import type { IDatabaseService } from "../services/IDatabaseService.js";

/**
 * Base tool interface that all tools must implement.
 * Provides a unified structure for tool definition and execution.
 */
export interface Tool<TParams = any, TResult = any> {
  /** Unique identifier for the tool (snake_case) */
  name: string;

  /** Human-readable description of what the tool does */
  description: string;

  /** JSON Schema for tool parameters (used by AI) */
  parameters: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };

  /**
   * Executes the tool with given parameters and database access.
   * @param params - Tool-specific parameters
   * @param databaseService - Database service for data access
   * @returns Raw data result
   */
  execute(params: TParams, databaseService: IDatabaseService): Promise<TResult>;
}

/**
 * Tool registry type - maps tool names to tool instances.
 */
export type ToolRegistry = Map<string, Tool>;
