import { AppDataSource, initializeDatabase } from "../database/data-source.js";
import { DatabaseService } from "./DatabaseService.js";
import { GeminiAIService } from "./GeminiAIService.js";
import { QueryHandler } from "../../domain/use-cases/QueryHandler.js";

/**
 * Service container interface defining all available services.
 */
export interface ServiceContainer {
  /** Database service for data access operations */
  databaseService: DatabaseService;

  /** AI service for natural language query processing */
  aiService: GeminiAIService;

  /** Query handler orchestrating AI and database operations */
  queryHandler: QueryHandler;
}

/**
 * Initializes and returns all application services.
 * This function sets up the database connection and creates service instances
 * with proper dependency injection.
 *
 * @returns Promise resolving to an object containing all initialized services
 * @throws Error if database initialization or service creation fails
 */
export async function getServices(): Promise<ServiceContainer> {
  try {
    // Initialize database connection
    await initializeDatabase();

    // Create database service instance
    const databaseService = new DatabaseService(AppDataSource);

    // Get API key from environment
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY environment variable is required. Please set it in your .env file."
      );
    }

    // Create AI service instance
    const aiService = new GeminiAIService(apiKey);

    // Create query handler with both services
    const queryHandler = new QueryHandler(aiService, databaseService);

    return {
      databaseService,
      aiService,
      queryHandler,
    };
  } catch (error) {
    console.error("❌ Error initializing services:", error);
    throw new Error(
      `Failed to initialize services: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

/**
 * Cleanup function to close database connections and release resources.
 * Should be called when shutting down the application.
 */
export async function closeServices(): Promise<void> {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log("✅ Database connection closed successfully");
    }
  } catch (error) {
    console.error("❌ Error closing services:", error);
    throw new Error(
      `Failed to close services: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}
