/**
 * Customer entity representing a client in the warehouse management system.
 * Contains basic customer information including contact details and location.
 */
export interface Customer {
  /** Unique identifier for the customer */
  id: string;

  /** Full name of the customer */
  name: string;

  /** Email address for customer communication */
  email: string;

  /** Geographic location of the customer */
  location: string;
}
