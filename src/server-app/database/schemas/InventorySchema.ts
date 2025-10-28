import { EntitySchema } from "typeorm";
import type { Inventory } from "../../../domain/entities/Inventory.js";

/**
 * TypeORM EntitySchema for the Inventory entity.
 * Maps the Inventory interface to the 'inventory' database table.
 * Foreign keys reference Product and Warehouse entities.
 */
export const InventorySchema = new EntitySchema<Inventory>({
  name: "Inventory",
  tableName: "inventory",
  columns: {
    id: {
      type: "varchar",
      primary: true,
      generated: "uuid",
    },
    productId: {
      type: "varchar",
    },
    warehouseId: {
      type: "varchar",
    },
    quantity: {
      type: "integer",
    },
    lastRestocked: {
      type: "datetime",
    },
  },
  indices: [
    {
      name: "IDX_INVENTORY_PRODUCT",
      columns: ["productId"],
    },
    {
      name: "IDX_INVENTORY_WAREHOUSE",
      columns: ["warehouseId"],
    },
  ],
});
