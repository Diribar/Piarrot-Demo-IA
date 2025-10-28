import { DataSource, Between, Repository } from "typeorm";
import type { IDatabaseService } from "../../domain/services/IDatabaseService.js";
import type { Product } from "../../domain/entities/Product.js";
import type {
  Inventory,
  InventoryWithProduct,
  InventoryWithWarehouse,
} from "../../domain/entities/Inventory.js";
import type { Sale, SaleWithRelations } from "../../domain/entities/Sale.js";
import type { Customer } from "../../domain/entities/Customer.js";
import { ProductSchema } from "../database/schemas/ProductSchema.js";
import { InventorySchema } from "../database/schemas/InventorySchema.js";
import { SaleSchema } from "../database/schemas/SaleSchema.js";
import { CustomerSchema } from "../database/schemas/CustomerSchema.js";

/**
 * Implementation of IDatabaseService using TypeORM.
 * Provides data access operations for the WMS using TypeORM repositories.
 */
export class DatabaseService implements IDatabaseService {
  private productRepository: Repository<Product>;
  private inventoryRepository: Repository<Inventory>;
  private saleRepository: Repository<Sale>;
  private customerRepository: Repository<Customer>;

  /**
   * Creates a new DatabaseService instance.
   * @param dataSource - TypeORM DataSource instance for database operations
   */
  constructor(dataSource: DataSource) {
    this.productRepository = dataSource.getRepository(ProductSchema);
    this.inventoryRepository = dataSource.getRepository(InventorySchema);
    this.saleRepository = dataSource.getRepository(SaleSchema);
    this.customerRepository = dataSource.getRepository(CustomerSchema);
  }

  /**
   * Retrieves a product by its unique identifier.
   * @param id - The unique product identifier
   * @returns The product if found, null otherwise
   */
  async getProductById(id: string): Promise<Product | null> {
    try {
      const product = await this.productRepository.findOne({
        where: { id },
      });
      return product;
    } catch (error) {
      console.error(`Error fetching product by ID ${id}:`, error);
      throw new Error(
        `Failed to fetch product: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves all products in the system.
   * Products are ordered alphabetically by name.
   * @returns Array of all products
   */
  async getAllProducts(): Promise<Product[]> {
    try {
      const products = await this.productRepository.find({
        order: { name: "ASC" },
      });
      return products;
    } catch (error) {
      console.error("Error fetching all products:", error);
      throw new Error(
        `Failed to fetch products: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves all inventory records for a specific product.
   * Includes warehouse information for each inventory record.
   * @param productId - The unique product identifier
   * @returns Array of inventory records for the product
   */
  async getInventoryByProductId(
    productId: string
  ): Promise<InventoryWithWarehouse[]> {
    try {
      const inventories = (await this.inventoryRepository.find({
        where: { productId },
        relations: ["warehouse"],
      })) as InventoryWithWarehouse[];
      return inventories;
    } catch (error) {
      console.error(
        `Error fetching inventory for product ${productId}:`,
        error
      );
      throw new Error(
        `Failed to fetch inventory: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves all sales within a specific date range.
   * Includes product and customer information for each sale.
   * @param startDate - Start of the date range (inclusive)
   * @param endDate - End of the date range (inclusive)
   * @returns Array of sales within the date range, ordered by date (newest first)
   */
  async getSalesByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<SaleWithRelations[]> {
    try {
      const sales = (await this.saleRepository.find({
        where: {
          soldAt: Between(startDate, endDate),
        },
        relations: ["product", "customer"],
        order: { soldAt: "DESC" },
      })) as SaleWithRelations[];
      return sales;
    } catch (error) {
      console.error(
        `Error fetching sales for date range ${startDate} to ${endDate}:`,
        error
      );
      throw new Error(
        `Failed to fetch sales: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves all sales for a specific date.
   * Includes product and customer information for each sale.
   * @param date - The date to query sales for
   * @returns Array of sales on the specified date, ordered by time (newest first)
   */
  async getSalesByDate(date: Date): Promise<SaleWithRelations[]> {
    try {
      // Create start and end of day boundaries
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      return await this.getSalesByDateRange(startOfDay, endOfDay);
    } catch (error) {
      console.error(`Error fetching sales for date ${date}:`, error);
      throw new Error(
        `Failed to fetch sales for date: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves a customer by their unique identifier.
   * @param id - The unique customer identifier
   * @returns The customer if found, null otherwise
   */
  async getCustomerById(id: string): Promise<Customer | null> {
    try {
      const customer = await this.customerRepository.findOne({
        where: { id },
      });
      return customer;
    } catch (error) {
      console.error(`Error fetching customer by ID ${id}:`, error);
      throw new Error(
        `Failed to fetch customer: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves products with the oldest stock based on last restock date.
   * Returns products that haven't been restocked in the longest time.
   * @param limit - Maximum number of products to return
   * @returns Array of products with their oldest inventory records
   */
  async getProductsWithOldestStock(
    limit: number
  ): Promise<InventoryWithProduct[]> {
    try {
      const inventories = (await this.inventoryRepository.find({
        relations: ["product"],
        order: { lastRestocked: "ASC" },
        take: limit,
      })) as InventoryWithProduct[];

      return inventories.filter((inventory) => inventory.product !== undefined);
    } catch (error) {
      console.error("Error fetching products with oldest stock:", error);
      throw new Error(
        `Failed to fetch oldest stock products: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Calculates total revenue for a specific month.
   * Sums all sale amounts within the specified month.
   * @param year - The year (e.g., 2025)
   * @param month - The month (1-12)
   * @returns Total revenue for the specified month
   */
  async getMonthlyRevenue(year: number, month: number): Promise<number> {
    try {
      // Create start and end dates for the month
      const startDate = new Date(year, month - 1, 1, 0, 0, 0, 0);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);

      const sales = await this.getSalesByDateRange(startDate, endDate);

      // Sum all sale amounts
      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);

      return totalRevenue;
    } catch (error) {
      console.error(
        `Error calculating monthly revenue for ${year}-${month}:`,
        error
      );
      throw new Error(
        `Failed to calculate monthly revenue: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Retrieves customer deliveries (sales) for a specific date.
   * Groups sales by customer for the specified date.
   * @param date - The date to query deliveries for
   * @returns Array of customers with their sales on the specified date
   */
  async getCustomerDeliveriesByDate(
    date: Date
  ): Promise<Array<{ customer: Customer; sales: Sale[] }>> {
    try {
      const sales = await this.getSalesByDate(date);

      // Group sales by customer
      const customerSalesMap = new Map<string, SaleWithRelations[]>();

      for (const sale of sales) {
        const customerId = sale.customerId;
        if (!customerSalesMap.has(customerId)) {
          customerSalesMap.set(customerId, []);
        }
        customerSalesMap.get(customerId)!.push(sale);
      }

      // Build result array with customer objects
      const result: Array<{ customer: Customer; sales: Sale[] }> = [];

      for (const [customerId, customerSales] of customerSalesMap.entries()) {
        // Get customer object (it should be in relations from getSalesByDate)
        let customer: Customer | null = null;
        if (customerSales.length > 0 && customerSales[0]?.customer) {
          customer = customerSales[0].customer;
        } else {
          customer = await this.getCustomerById(customerId);
        }

        if (customer) {
          result.push({
            customer,
            sales: customerSales,
          });
        }
      }

      return result;
    } catch (error) {
      console.error(
        `Error fetching customer deliveries for date ${date}:`,
        error
      );
      throw new Error(
        `Failed to fetch customer deliveries: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }
}
