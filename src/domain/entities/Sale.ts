import type { Product } from "./Product.js";
import type { Customer } from "./Customer.js";

/**
 * Sale entity representing a transaction where a product was sold to a customer.
 * Contains information about the sale including quantity, amount, and timing.
 */
export interface Sale {
  /** Unique identifier for the sale transaction */
  id: string;

  /** Reference to the product that was sold */
  productId: string;

  /** Reference to the customer who made the purchase */
  customerId: string;

  /** Quantity of products sold in this transaction */
  quantity: number;

  /** Total monetary amount of the sale */
  amount: number;

  /** Date and time when the sale occurred */
  soldAt: Date;
}

export interface SaleWithRelations extends Sale {
  product: Product;
  customer: Customer;
}
