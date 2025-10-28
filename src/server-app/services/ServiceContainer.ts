import { AppDataSource, initializeDatabase } from "../database/data-source.js";
import { DatabaseService } from "./DatabaseService.js";
import { GeminiAIService } from "./GeminiAIService.js";
import { QueryHandler } from "../../domain/use-cases/QueryHandler.js";

/**
 * Service container class providing singleton access to all application services.
 * Ensures database initialization happens only once and services are reused across requests.
 */
export class ServiceContainer {
  private static instance: ServiceContainer | null = null;
  private databaseService!: DatabaseService;
  private aiService!: GeminiAIService;
  private queryHandler!: QueryHandler;
  private initialized: boolean = false;

  private constructor() {
    // Private constructor to prevent direct instantiation
  }

  /**
   * Get the singleton instance of the service container.
   * Note: You must call initialize() before using the services.
   */
  public static getInstance(): ServiceContainer {
    if (!ServiceContainer.instance) {
      ServiceContainer.instance = new ServiceContainer();
    }
    return ServiceContainer.instance;
  }

  /**
   * Initialize all services. Must be called before using any services.
   * Safe to call multiple times - will only initialize once.
   */
  public async initialize(): Promise<void> {
    if (this.initialized) {
      return; // Already initialized
    }

    try {
      // Initialize database connection
      await initializeDatabase();

      // Create database service instance
      this.databaseService = new DatabaseService(AppDataSource);

      // Get API key from environment
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error(
          "GEMINI_API_KEY environment variable is required. Please set it in your .env file."
        );
      }

      // Create AI service instance with system prompt from QueryHandler
      this.aiService = new GeminiAIService(
        apiKey,
        QueryHandler.getSystemPrompt()
      );

      // Create query handler with both services
      this.queryHandler = new QueryHandler(
        this.aiService,
        this.databaseService
      );

      this.initialized = true;
      console.log("✅ Service container initialized successfully");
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
   * Get the database service instance.
   * @throws Error if services haven't been initialized
   */
  public getDatabaseService(): DatabaseService {
    this.ensureInitialized();
    return this.databaseService;
  }

  /**
   * Get the AI service instance.
   * @throws Error if services haven't been initialized
   */
  public getAIService(): GeminiAIService {
    this.ensureInitialized();
    return this.aiService;
  }

  /**
   * Get the query handler instance.
   * @throws Error if services haven't been initialized
   */
  public getQueryHandler(): QueryHandler {
    this.ensureInitialized();
    return this.queryHandler;
  }

  /**
   * Check if services have been initialized.
   */
  public isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Cleanup function to close database connections and release resources.
   * Should be called when shutting down the application.
   */
  public async close(): Promise<void> {
    try {
      if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        console.log("✅ Database connection closed successfully");
      }
      this.initialized = false;
    } catch (error) {
      console.error("❌ Error closing services:", error);
      throw new Error(
        `Failed to close services: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Ensure services have been initialized before use.
   * @throws Error if not initialized
   */
  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error(
        "ServiceContainer has not been initialized. Call initialize() first."
      );
    }
  }
}

// Legacy functions for backward compatibility

/**
 * @deprecated Use ServiceContainer.getInstance().initialize() instead
 */
export async function getServices() {
  const container = ServiceContainer.getInstance();
  await container.initialize();
  return {
    databaseService: container.getDatabaseService(),
    aiService: container.getAIService(),
    queryHandler: container.getQueryHandler(),
  };
}

/**
 * @deprecated Use ServiceContainer.getInstance().close() instead
 */
export async function closeServices(): Promise<void> {
  const container = ServiceContainer.getInstance();
  await container.close();
}
