import type { Product } from "../entities/Product.js";
import type {
  Inventory,
  InventoryWithProduct,
  InventoryWithWarehouse,
} from "../entities/Inventory.js";
import type { Sale, SaleWithRelations } from "../entities/Sale.js";
import type { Customer } from "../entities/Customer.js";

/**
 * Database service interface defining all data access operations.
 * This interface establishes the contract for database interactions without
 * coupling the domain layer to any specific database implementation.
 */
export interface IDatabaseService {
  /**
   * Retrieves a product by its unique identifier.
   * @param id - The unique product identifier
   * @returns The product if found, null otherwise
   */
  getProductById(id: string): Promise<Product | null>;

  /**
   * Retrieves all products in the system.
   * @returns Array of all products
   */
  getAllProducts(): Promise<Product[]>;

  /**
   * Retrieves all inventory records for a specific product.
   * @param productId - The unique product identifier
   * @returns Array of inventory records for the product
   */
  getInventoryByProductId(productId: string): Promise<InventoryWithWarehouse[]>;

  /**
   * Retrieves all sales within a specific date range.
   * @param startDate - Start of the date range (inclusive)
   * @param endDate - End of the date range (inclusive)
   * @returns Array of sales within the date range
   */
  getSalesByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<SaleWithRelations[]>;

  /**
   * Retrieves all sales for a specific date.
   * @param date - The date to query sales for
   * @returns Array of sales on the specified date
   */
  getSalesByDate(date: Date): Promise<SaleWithRelations[]>;

  /**
   * Retrieves a customer by their unique identifier.
   * @param id - The unique customer identifier
   * @returns The customer if found, null otherwise
   */
  getCustomerById(id: string): Promise<Customer | null>;

  /**
   * Retrieves products with the oldest stock based on last restock date.
   * @param limit - Maximum number of products to return
   * @returns Array of products with their oldest inventory records
   */
  getProductsWithOldestStock(limit: number): Promise<InventoryWithProduct[]>;

  /**
   * Calculates total revenue for a specific month.
   * @param year - The year (e.g., 2025)
   * @param month - The month (1-12)
   * @returns Total revenue for the specified month
   */
  getMonthlyRevenue(year: number, month: number): Promise<number>;

  /**
   * Retrieves customer deliveries (sales) for a specific date.
   * @param date - The date to query deliveries for
   * @returns Array of customers with their sales on the specified date
   */
  getCustomerDeliveriesByDate(
    date: Date
  ): Promise<Array<{ customer: Customer; sales: Sale[] }>>;
}
