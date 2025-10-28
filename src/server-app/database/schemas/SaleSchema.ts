import { EntitySchema } from "typeorm";
import type { Sale } from "../../../domain/entities/Sale.js";

/**
 * TypeORM EntitySchema for the Sale entity.
 * Maps the Sale interface to the 'sales' database table.
 * Foreign keys reference Product and Customer entities.
 */
export const SaleSchema = new EntitySchema<Sale>({
  name: "Sale",
  tableName: "sales",
  columns: {
    id: {
      type: "varchar",
      primary: true,
      generated: "uuid",
    },
    productId: {
      type: "varchar",
    },
    customerId: {
      type: "varchar",
    },
    quantity: {
      type: "integer",
    },
    amount: {
      type: "float",
    },
    soldAt: {
      type: "datetime",
    },
  },
  indices: [
    {
      name: "IDX_SALE_PRODUCT",
      columns: ["productId"],
    },
    {
      name: "IDX_SALE_CUSTOMER",
      columns: ["customerId"],
    },
    {
      name: "IDX_SALE_SOLD_AT",
      columns: ["soldAt"],
    },
  ],
});
