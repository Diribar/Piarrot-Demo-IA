import type { Tool, ToolRegistry } from "./base.js";
import { queryTodaysSalesTool } from "./QueryTodaysSalesTool.js";
import { queryProductStockTool } from "./QueryProductStockTool.js";
import { queryLongestStockedProductsTool } from "./QueryLongestStockedProductsTool.js";
import { queryCustomerDeliveriesTool } from "./QueryCustomerDeliveriesTool.js";
import { queryMonthlyProfitabilityTool } from "./QueryMonthlyProfitabilityTool.js";

/**
 * Array of all available tools.
 * Add new tools here to automatically register them across the system.
 */
export const ALL_TOOLS: Tool[] = [
  queryTodaysSalesTool,
  queryProductStockTool,
  queryLongestStockedProductsTool,
  queryCustomerDeliveriesTool,
  queryMonthlyProfitabilityTool,
];

/**
 * Creates a tool registry map for fast lookup by name.
 * @returns Map of tool name to tool instance
 */
export function createToolRegistry(): ToolRegistry {
  const registry = new Map<string, Tool>();
  for (const tool of ALL_TOOLS) {
    registry.set(tool.name, tool);
  }
  return registry;
}

/**
 * Gets tool declarations formatted for Gemini AI.
 * Converts our tool format to Gemini's function declaration format.
 * @returns Array of tool declarations for Gemini
 */
export function getGeminiToolDeclarations() {
  return ALL_TOOLS.map((tool) => ({
    name: tool.name,
    description: tool.description,
    parameters: tool.parameters,
  }));
}

// Export base types
export * from "./base.js";

// Export individual tools
export * from "./QueryTodaysSalesTool.js";
export * from "./QueryProductStockTool.js";
export * from "./QueryLongestStockedProductsTool.js";
export * from "./QueryCustomerDeliveriesTool.js";
export * from "./QueryMonthlyProfitabilityTool.js";
