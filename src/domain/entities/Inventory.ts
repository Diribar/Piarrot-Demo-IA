/**
 * Inventory entity representing stock levels of products in warehouses.
 * Tracks quantity and last restock information for inventory management.
 */
export interface Inventory {
  /** Unique identifier for the inventory record */
  id: string;

  /** Reference to the product being tracked */
  productId: string;

  /** Reference to the warehouse storing the product */
  warehouseId: string;

  /** Current quantity of the product in stock */
  quantity: number;

  /** Date and time when the product was last restocked */
  lastRestocked: Date;
}
