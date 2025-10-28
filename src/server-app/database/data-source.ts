import "reflect-metadata";
import { DataSource } from "typeorm";
import { ProductSchema } from "./schemas/ProductSchema.js";
import { WarehouseSchema } from "./schemas/WarehouseSchema.js";
import { CustomerSchema } from "./schemas/CustomerSchema.js";
import { InventorySchema } from "./schemas/InventorySchema.js";
import { SaleSchema } from "./schemas/SaleSchema.js";

/**
 * TypeORM DataSource configuration for the WMS demo application.
 * Uses SQLite (better-sqlite3) as the database driver.
 *
 * Configuration can be controlled via environment variables:
 * - DB_PATH: Path to the SQLite database file (default: ./wms-demo.db)
 */
export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: process.env.DB_PATH || "./wms-demo.db",
  synchronize: true, // Auto-create tables (for demo purposes only)
  logging: false,
  entities: [
    ProductSchema,
    WarehouseSchema,
    CustomerSchema,
    InventorySchema,
    SaleSchema,
  ],
});

/**
 * Initialize the database connection.
 * This function ensures the DataSource is initialized only once (singleton pattern).
 *
 * @returns Promise that resolves when the database is ready
 * @throws Error if initialization fails
 */
export async function initializeDatabase(): Promise<void> {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log("✅ Database connection established successfully");
    }
  } catch (error) {
    console.error("❌ Error initializing database:", error);
    throw new Error(
      `Failed to initialize database: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}
