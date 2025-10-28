import { EntitySchema } from "typeorm";
import type { Customer } from "../../../domain/entities/Customer.js";

/**
 * TypeORM EntitySchema for the Customer entity.
 * Maps the Customer interface to the 'customers' database table.
 */
export const CustomerSchema = new EntitySchema<Customer>({
  name: "Customer",
  tableName: "customers",
  columns: {
    id: {
      type: "varchar",
      primary: true,
      generated: "uuid",
    },
    name: {
      type: "varchar",
    },
    email: {
      type: "varchar",
    },
    location: {
      type: "varchar",
    },
  },
});
