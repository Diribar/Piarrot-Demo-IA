# Phase 2: Database Setup with TypeORM - Detailed Implementation Prompt

**Context**: This is Phase 2 of building an AI-powered WMS query demo. We have completed the domain layer with entities, service interfaces, and use-case implementations. Now we need to set up TypeORM with EntitySchemas, configure SQLite, and create seed data for the demo.

**Current Project Structure**:

```
src/
├── domain/
│   ├── entities/          (completed in Phase 1)
│   ├── services/          (completed in Phase 1)
│   └── use-cases/         (completed in Phase 1 & 1.5)
└── server-app/
    └── database/          (to be created)
```

**Technologies**: TypeORM with EntitySchemas, SQLite (better-sqlite3), TypeScript ES modules

**Dependencies**: Ensure these are installed:

- `typeorm@^0.3.27`
- `better-sqlite3` (SQLite driver for TypeORM)
- `reflect-metadata@^0.2.2`

---

## Task: Setup TypeORM Database Layer

Create TypeORM EntitySchema definitions for all domain entities, configure the SQLite data source, and implement a seed script to populate the database with realistic demo data.

---

## 1. Create EntitySchema Definitions

Create TypeORM EntitySchemas in `src/server-app/database/schemas/` for each domain entity. Use EntitySchemas (not decorators) to keep domain entities clean.

**ProductSchema.ts**

- Map to table name: `products`
- Columns: `id` (varchar, primary, generated uuid), `sku` (varchar, unique), `name` (varchar), `category` (varchar), `price` (decimal/float), `description` (text)
- Import the `Product` interface from domain entities
- Export as `EntitySchema<Product>`

**WarehouseSchema.ts**

- Map to table name: `warehouses`
- Columns: `id` (varchar, primary, generated uuid), `name` (varchar), `location` (varchar)
- Import the `Warehouse` interface from domain entities
- Export as `EntitySchema<Warehouse>`

**CustomerSchema.ts**

- Map to table name: `customers`
- Columns: `id` (varchar, primary, generated uuid), `name` (varchar), `email` (varchar), `location` (varchar)
- Import the `Customer` interface from domain entities
- Export as `EntitySchema<Customer>`

**InventorySchema.ts**

- Map to table name: `inventory`
- Columns: `id` (varchar, primary, generated uuid), `productId` (varchar, foreign key to products), `warehouseId` (varchar, foreign key to warehouses), `quantity` (integer), `lastRestocked` (datetime)
- Define relations: `product` (many-to-one with Product), `warehouse` (many-to-one with Warehouse)
- Import the `Inventory` interface from domain entities
- Export as `EntitySchema<Inventory>`

**SaleSchema.ts**

- Map to table name: `sales`
- Columns: `id` (varchar, primary, generated uuid), `productId` (varchar, foreign key to products), `customerId` (varchar, foreign key to customers), `quantity` (integer), `amount` (decimal/float), `soldAt` (datetime)
- Define relations: `product` (many-to-one with Product), `customer` (many-to-one with Customer)
- Import the `Sale` interface from domain entities
- Export as `EntitySchema<Sale>`

**Requirements for all schemas**:

- Use ES module imports with `.js` extensions
- Keep schemas aligned with domain entity interfaces
- Use proper TypeORM column types for SQLite compatibility
- Add indexes on foreign keys for query performance

---

## 2. Configure TypeORM Data Source

**File**: `src/server-app/database/data-source.ts`

Create and export a TypeORM DataSource configuration:

**Configuration requirements**:

- Database type: `better-sqlite3`
- Database file: Read from environment variable `DB_PATH` or default to `./wms-demo.db`
- Synchronize: `true` (for demo purposes - creates tables automatically)
- Logging: `false` (or `true` for debugging)
- Entities: Import and register all EntitySchemas
- Import `reflect-metadata` at the top of the file

**Export**:

- Export a configured `DataSource` instance named `AppDataSource`
- Export an `initializeDatabase()` function that:
  - Initializes the data source if not already initialized
  - Returns a promise that resolves when ready
  - Handles errors gracefully with meaningful messages

**Notes**:

- The data source should be a singleton
- Add JSDoc comments explaining the configuration
- Use environment variables for configuration (DB_PATH)

---

## 3. Create Database Seed Script

**File**: `src/server-app/database/seed.ts`

Create a comprehensive seed script that populates the database with realistic demo data:

**Seed Data Requirements**:

1. **Warehouses** (3-4 warehouses):

   - Different locations (e.g., "New York", "Los Angeles", "Chicago", "Dallas")
   - Realistic warehouse names (e.g., "North Distribution Center", "West Coast Hub")

2. **Products** (20-30 products):

   - Various categories (e.g., "Electronics", "Furniture", "Office Supplies", "Tools", "Clothing")
   - Unique SKUs (e.g., "ELEC-001", "FURN-025", "OFFC-103")
   - Realistic names and descriptions
   - Prices ranging from $10 to $2000

3. **Customers** (15-25 customers):

   - Mix of business and individual names
   - Email addresses matching names
   - Various locations matching or near warehouse locations

4. **Inventory** (50-80 inventory records):

   - Distribute products across warehouses
   - Varying quantities (some low stock, some high)
   - `lastRestocked` dates spread over the past 90 days
   - Some products should have very old restocking dates (60-90 days ago) for the "longest stocked" query
   - Some products should be in multiple warehouses

5. **Sales** (100-200 sales records):
   - Generate sales spanning the last 30 days
   - Include multiple sales for today (for "today's sales" query)
   - Include sales for the current month (for "monthly profitability" query)
   - Vary quantities and calculate amounts based on product prices
   - Link to existing products and customers
   - Ensure realistic distribution (more recent sales, some big orders, mostly small)

**Implementation**:

- Create a `seedDatabase()` async function
- Use TypeORM repository methods to insert data
- Check if data already exists before seeding (check if products table has records)
- Use transactions if possible for data integrity
- Generate dates using JavaScript Date objects
- Use helper functions to generate random data if needed
- Log progress to console (e.g., "Seeded 25 products...", "Seeded 150 sales...")
- Handle errors and rollback if needed

**Export**:

- Export the `seedDatabase()` function
- Optionally export a main execution block that can be run directly (e.g., `if (import.meta.url === ... )`)

---

## 4. Create Helper/Utility Functions (Optional but Recommended)

**File**: `src/server-app/database/seed-helpers.ts` (optional)

Create helper functions for generating seed data:

- `generateRandomDate(daysAgo: number): Date` - Generate a random date within the past N days
- `randomChoice<T>(array: T[]): T` - Pick a random element from an array
- `randomInt(min: number, max: number): number` - Generate random integer in range

---

## Requirements:

1. All files use ES module syntax with `.js` extensions in imports
2. EntitySchemas must properly type-check with domain entity interfaces
3. Data source should be configurable via environment variables
4. Seed data should be realistic and comprehensive enough for all demo queries
5. Include proper error handling and logging
6. Ensure foreign key relationships are properly set up
7. Add JSDoc comments explaining key functions
8. The seed script should be idempotent (safe to run multiple times)

---

## Expected Outcome:

After completing this phase, you should have:

- Five EntitySchema files properly mapping domain entities to database tables
- A configured TypeORM DataSource for SQLite
- An initialization function to set up the database
- A comprehensive seed script with realistic WMS demo data
- The ability to run the seed script and have a fully populated SQLite database

You should be able to:

1. Import and initialize the data source: `await initializeDatabase()`
2. Run the seed script: `await seedDatabase()`
3. Query the database using TypeORM repositories
4. See tables created in `wms-demo.db` with demo data

---

## Testing Checklist:

- [ ] All EntitySchemas compile without TypeScript errors
- [ ] Data source initializes successfully
- [ ] Tables are created automatically when data source initializes
- [ ] Seed script runs without errors
- [ ] Database contains realistic demo data across all tables
- [ ] Foreign key relationships are properly established
- [ ] Can query data using TypeORM repositories
- [ ] Seed script can be run multiple times safely (idempotent)

---

**Note**: In the next phase (Phase 3), we'll implement the `DatabaseService` that uses these schemas and repositories to fulfill the `IDatabaseService` interface contract.
