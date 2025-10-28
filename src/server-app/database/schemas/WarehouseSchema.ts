import { EntitySchema } from "typeorm";
import type { Warehouse } from "../../../domain/entities/Warehouse.js";

/**
 * TypeORM EntitySchema for the Warehouse entity.
 * Maps the Warehouse interface to the 'warehouses' database table.
 */
export const WarehouseSchema = new EntitySchema<Warehouse>({
  name: "Warehouse",
  tableName: "warehouses",
  columns: {
    id: {
      type: "varchar",
      primary: true,
      generated: "uuid",
    },
    name: {
      type: "varchar",
    },
    location: {
      type: "varchar",
    },
  },
});
