/**
 * Product entity representing an item in the warehouse management system.
 * Contains basic product information including identification, categorization, and pricing.
 */
export interface Product {
  /** Unique identifier for the product */
  id: string;

  /** Stock Keeping Unit - unique product code */
  sku: string;

  /** Display name of the product */
  name: string;

  /** Category classification of the product */
  category: string;

  /** Price of the product in the system's currency */
  price: number;

  /** Detailed description of the product */
  description: string;
}
