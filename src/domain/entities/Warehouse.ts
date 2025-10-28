/**
 * Warehouse entity representing a physical storage location.
 * Contains basic warehouse information including identification and location.
 */
export interface Warehouse {
  /** Unique identifier for the warehouse */
  id: string;

  /** Name of the warehouse */
  name: string;

  /** Geographic location of the warehouse */
  location: string;
}
