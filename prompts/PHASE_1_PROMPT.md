# Phase 1: Domain Layer Setup - Detailed Implementation Prompt

**Context**: I'm building a demo application to showcase AI-powered querying of a Warehouse Management System database. This is a TypeScript project using clean architecture principles, where the domain layer contains pure business entities and interfaces with no external dependencies.

**Current Project Structure**:
```
src/
├── domain/
│   ├── entities/
│   ├── services/
│   └── use-cases/
└── server-app/
```

**Technologies**: TypeScript with strict mode, ES modules (type: "module" in package.json)

---

## Task: Implement the Domain Layer

Create all domain entities, service interfaces, and use case types following clean architecture principles. The domain layer should have NO dependencies on external frameworks - only pure TypeScript types and interfaces.

---

## 1. Create Domain Entities

Create the following entity files in `src/domain/entities/`:

**Product.ts**
- Properties: `id` (string), `sku` (string), `name` (string), `category` (string), `price` (number), `description` (string)
- Export as a TypeScript interface

**Inventory.ts**
- Properties: `id` (string), `productId` (string), `warehouseId` (string), `quantity` (number), `lastRestocked` (Date)
- Export as a TypeScript interface

**Sale.ts**
- Properties: `id` (string), `productId` (string), `customerId` (string), `quantity` (number), `amount` (number), `soldAt` (Date)
- Export as a TypeScript interface

**Customer.ts**
- Properties: `id` (string), `name` (string), `email` (string), `location` (string)
- Export as a TypeScript interface

**Warehouse.ts**
- Properties: `id` (string), `name` (string), `location` (string)
- Export as a TypeScript interface

---

## 2. Create Service Interfaces

Create the following interface files in `src/domain/services/`:

**IDatabaseService.ts**
- Define an interface with methods for:
  - `getProductById(id: string): Promise<Product | null>`
  - `getAllProducts(): Promise<Product[]>`
  - `getInventoryByProductId(productId: string): Promise<Inventory[]>`
  - `getSalesByDateRange(startDate: Date, endDate: Date): Promise<Sale[]>`
  - `getSalesByDate(date: Date): Promise<Sale[]>`
  - `getCustomerById(id: string): Promise<Customer | null>`
  - `getProductsWithOldestStock(limit: number): Promise<Array<{ product: Product; inventory: Inventory }>>`
  - `getMonthlyRevenue(year: number, month: number): Promise<number>`
  - `getCustomerDeliveriesByDate(date: Date): Promise<Array<{ customer: Customer; sales: Sale[] }>>`
- Import all necessary entity types

**IAIService.ts**
- Define an interface with methods for:
  - `query(userMessage: string, conversationHistory?: Array<{ role: string; content: string }>): Promise<AIQueryResult>`
- Define `AIQueryResult` type with properties: `response` (string), `toolCalls` (optional array), `data` (optional any)

---

## 3. Create Use Cases Types

Create the following in `src/domain/use-cases/`:

**types.ts**
- Define TypeScript types for AI tool schemas that will be used with Gemini function calling:
  - `ToolDefinition` - Generic type for a tool with `name`, `description`, and `parameters`
  - `QueryTodaysSalesTool` - Tool for getting today's sales (no parameters needed)
  - `QueryProductStockTool` - Tool for checking product stock (parameters: `productId` or `sku` as string)
  - `QueryLongestStockedProductsTool` - Tool for getting products with oldest stock (parameters: `limit` as number, default 10)
  - `QueryCustomerDeliveriesTool` - Tool for getting customer deliveries (parameters: `date` as string in ISO format)
  - `QueryMonthlyProfitabilityTool` - Tool for monthly profitability (parameters: `year` as number, `month` as number 1-12)

- Define a union type `WMSTools` that includes all the above tool types
- Define parameter types for each tool

**QueryHandler.ts**
- Create an interface `IQueryHandler` with a method:
  - `handleQuery(userQuestion: string): Promise<QueryResult>`
- Define `QueryResult` type with: `answer` (string), `data` (optional any), `visualizationType` (optional: 'table' | 'card' | 'list')

---

## Requirements:
1. All files must use ES module syntax (`import`/`export`)
2. All entities should be simple interfaces (no classes, no methods)
3. Service interfaces should only define contracts, no implementations
4. Use proper TypeScript types (avoid `any` where possible, except for flexible data fields)
5. Add JSDoc comments to interfaces explaining their purpose
6. Ensure all imports use `.js` extension (TypeScript ES modules requirement with "moduleResolution": "nodenext")
7. Export everything that will be used by other layers

---

## Expected Outcome:
After completing this phase, the domain layer should be completely framework-agnostic with clear contracts for:
- Business entities (what data looks like)
- Service contracts (what operations are available)
- Use case types (how AI tools are defined)

All files should compile without errors when running `tsc --noEmit`.

---

**Note**: Do not implement any actual logic or database code - this is purely the domain/contract layer. Implementation will come in later phases.
