# Phase 1.5: Use Case Implementation - Detailed Implementation Prompt

**Context**: This is a continuation of Phase 1. We now need to implement the use-case layer that orchestrates domain services to handle AI-powered queries. This implementation stays in the domain layer and depends only on the abstract service interfaces we defined in Phase 1.

**Current Domain Structure**:

```
src/
└── domain/
    ├── entities/
    │   ├── Product.ts
    │   ├── Inventory.ts
    │   ├── Sale.ts
    │   ├── Customer.ts
    │   └── Warehouse.ts
    ├── services/
    │   ├── IDatabaseService.ts
    │   └── IAIService.ts
    └── use-cases/
        ├── types.ts
        └── QueryHandler.ts (interface only)
```

**Technologies**: TypeScript with strict mode, ES modules

---

## Task: Implement the QueryHandler Use Case

Create the implementation of the `IQueryHandler` interface in the domain layer. This implementation should:

- Depend only on the abstract service interfaces (`IDatabaseService`, `IAIService`)
- Orchestrate the AI service and database service to handle user queries
- Execute tool calls returned by the AI
- Format results for presentation

---

## 1. Implement QueryHandler

**File**: `src/domain/use-cases/QueryHandler.ts`

Update this file to include the actual implementation class alongside the interface:

**Requirements**:

1. Create a class `QueryHandler` that implements `IQueryHandler`
2. Constructor should accept:
   - `aiService: IAIService`
   - `databaseService: IDatabaseService`
3. Implement `handleQuery(userQuestion: string): Promise<QueryResult>` method that:
   - Calls the AI service with the user question
   - Processes any tool calls returned by the AI
   - Executes the appropriate database queries based on tool calls
   - Formats the data for presentation
   - Returns a `QueryResult` with answer, data, and visualization type

**Tool Execution Logic**:
The `handleQuery` method should handle these tool calls:

- **`queryTodaysSales`**:

  - Get today's date
  - Call `databaseService.getSalesByDate(today)`
  - Calculate total revenue
  - Return data as array of sales with summary
  - Visualization type: 'table'

- **`queryProductStock`**:

  - Extract `productId` or `sku` from parameters
  - Call `databaseService.getProductById(productId)`
  - Call `databaseService.getInventoryByProductId(productId)`
  - Aggregate inventory across warehouses
  - Visualization type: 'card'

- **`queryLongestStockedProducts`**:

  - Extract `limit` parameter (default to 10)
  - Call `databaseService.getProductsWithOldestStock(limit)`
  - Return products sorted by oldest restocking date
  - Visualization type: 'table'

- **`queryCustomerDeliveries`**:

  - Parse `date` parameter (ISO string)
  - Call `databaseService.getCustomerDeliveriesByDate(date)`
  - Group sales by customer
  - Visualization type: 'list'

- **`queryMonthlyProfitability`**:
  - Extract `year` and `month` parameters
  - Call `databaseService.getMonthlyRevenue(year, month)`
  - Calculate profitability (for demo, assume 30% margin)
  - Visualization type: 'card'

**Error Handling**:

- Wrap tool execution in try-catch blocks
- Return meaningful error messages in the response
- Handle cases where AI doesn't call any tools (just conversational response)

**Implementation Notes**:

- Keep the implementation clean and focused on orchestration
- Don't include any framework-specific code (no TypeORM, no Gemini SDK)
- Use only the abstract service interfaces
- The AI service should handle determining which tools to call based on the user question
- If the AI response includes tool calls, execute them and format the results
- If the AI response is just conversational (no tools), return it directly

---

## 2. Update types.ts

**File**: `src/domain/use-cases/types.ts`

Add any additional types needed for tool execution:

- `ToolCallResult` - Type for the result of executing a tool call with properties: `toolName` (string), `success` (boolean), `data` (any), `error` (optional string)
- `ToolExecutionContext` - Type containing the database service reference needed during tool execution

---

## Requirements:

1. Use dependency injection pattern (services passed to constructor)
2. Keep the implementation purely in TypeScript with no external dependencies
3. Use proper async/await patterns
4. Include JSDoc comments explaining the orchestration flow
5. Maintain separation: QueryHandler orchestrates, services do the actual work
6. Use ES module syntax with `.js` extensions in imports
7. Export both the interface and the implementation class

---

## Expected Outcome:

After completing this phase, you should have:

- A concrete `QueryHandler` class that implements `IQueryHandler`
- Clean orchestration logic that coordinates AI and database services
- Tool execution logic that maps AI tool calls to database operations
- Proper typing and error handling throughout
- A domain layer that's still framework-agnostic (depends only on abstractions)

The implementation can be tested once we have concrete service implementations in later phases, but it should compile without errors with `tsc --noEmit`.

---

**Note**: The actual AI tool definitions and how to pass them to the AI service will be implemented in Phase 3 when we create the `GeminiAIService`. For now, assume the `IAIService.query()` method returns tool calls that match the tool definitions from `types.ts`.
