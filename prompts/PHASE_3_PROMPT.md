# Phase 3: Server Implementation Layer - Detailed Implementation Prompt

**Context**: This is Phase 3 of building an AI-powered WMS query demo. We have completed the domain layer (entities, interfaces, use-cases) and database setup (TypeORM with SQLite). Now we need to implement the concrete services that fulfill the domain interfaces: DatabaseService using TypeORM and GeminiAIService using Google's Gemini AI.

**Current Project Structure**:

```
src/
├── domain/
│   ├── entities/          (completed - Phase 1)
│   ├── services/          (completed - Phase 1)
│   └── use-cases/         (completed - Phase 1 & 1.5)
└── server-app/
    ├── database/          (completed - Phase 2)
    │   ├── schemas/
    │   ├── data-source.ts
    ├── scripts/           (completed - Phase 2)
    │   └── seed-db.ts
    └── services/          (to be created)
```

**Technologies**: TypeORM, Google Generative AI SDK (@google/generative-ai), TypeScript ES modules

**Dependencies**: Ensure these are installed:

- `@google/generative-ai` - Google Gemini AI SDK
- TypeORM and database dependencies (already installed)

---

## Task: Implement Service Layer

Create concrete implementations of the domain service interfaces using TypeORM for database operations and Google Gemini AI for intelligent query processing with function calling.

---

## 1. Implement DatabaseService

**File**: `src/server-app/services/DatabaseService.ts`

Create a class that implements the `IDatabaseService` interface from the domain layer.

**Implementation Requirements**:

**Constructor**:

- Accept a TypeORM `DataSource` as a parameter
- Store repositories for each entity (Product, Inventory, Sale, Customer, Warehouse)

**Methods to Implement**:

1. **`getProductById(id: string): Promise<Product | null>`**

   - Use Product repository to find by id
   - Return null if not found

2. **`getAllProducts(): Promise<Product[]>`**

   - Use Product repository to find all products
   - Order by name

3. **`getInventoryByProductId(productId: string): Promise<Inventory[]>`**

   - Use Inventory repository to find all inventory records for a product
   - Include warehouse relation
   - Return array (product may be in multiple warehouses)

4. **`getSalesByDateRange(startDate: Date, endDate: Date): Promise<Sale[]>`**

   - Use Sale repository with a Between query on soldAt
   - Include product and customer relations
   - Order by soldAt descending

5. **`getSalesByDate(date: Date): Promise<Sale[]>`**

   - Get sales for a specific date (start of day to end of day)
   - Include product and customer relations
   - Order by soldAt descending

6. **`getCustomerById(id: string): Promise<Customer | null>`**

   - Use Customer repository to find by id
   - Return null if not found

7. **`getProductsWithOldestStock(limit: number): Promise<Array<{ product: Product; inventory: Inventory }>>`**

   - Query inventory ordered by lastRestocked ascending
   - Include product relation
   - Limit results
   - Return array of objects with both product and inventory data

8. **`getMonthlyRevenue(year: number, month: number): Promise<number>`**

   - Calculate start and end dates for the month
   - Get all sales in that month using getSalesByDateRange
   - Sum the amount field
   - Return total revenue

9. **`getCustomerDeliveriesByDate(date: Date): Promise<Array<{ customer: Customer; sales: Sale[] }>>`**
   - Get all sales for the date
   - Group by customer
   - Include full customer objects
   - Return array of customer + their sales

**Requirements**:

- Use TypeORM repository API (find, findOne, createQueryBuilder, etc.)
- Handle relations properly (use `relations` option or query builder joins)
- Use proper TypeScript typing throughout
- Add error handling for database operations
- Add JSDoc comments for each method
- Use ES module imports with `.js` extensions
- Export the class as default or named export

---

## 2. Implement GeminiAIService

**File**: `src/server-app/services/GeminiAIService.ts`

Create a class that implements the `IAIService` interface using Google's Gemini AI with function calling.

**Implementation Requirements**:

**Setup**:

- Import `GoogleGenerativeAI` from `@google/generative-ai`
- Import tool definitions from domain layer
- Configure Gemini model: `gemini-2.0-flash-exp` (or latest stable flash model)

**Constructor**:

- Accept API key as parameter (read from environment variable `GEMINI_API_KEY`)
- Initialize GoogleGenerativeAI client
- Set up the model with function calling enabled

**Define Function/Tool Declarations**:
Create Gemini-compatible function declarations for each tool:

1. **`queryTodaysSales`**

   - Name: `queryTodaysSales`
   - Description: "Get all sales transactions that occurred today, including revenue totals"
   - Parameters: none (empty schema)

2. **`queryProductStock`**

   - Name: `queryProductStock`
   - Description: "Check the current stock/inventory level for a specific product across all warehouses"
   - Parameters:
     - `productId` (string, optional): The product ID
     - `sku` (string, optional): The product SKU
     - At least one parameter required

3. **`queryLongestStockedProducts`**

   - Name: `queryLongestStockedProducts`
   - Description: "Get products that have been in stock the longest without being restocked"
   - Parameters:
     - `limit` (number, optional): Maximum number of products to return (default: 10)

4. **`queryCustomerDeliveries`**

   - Name: `queryCustomerDeliveries`
   - Description: "Get all customer deliveries/sales for a specific date"
   - Parameters:
     - `date` (string, required): Date in ISO format (YYYY-MM-DD)

5. **`queryMonthlyProfitability`**
   - Name: `queryMonthlyProfitability`
   - Description: "Calculate revenue and profitability for a specific month"
   - Parameters:
     - `year` (number, required): Year (e.g., 2025)
     - `month` (number, required): Month number (1-12)

**Method to Implement**:

**`query(userMessage: string, conversationHistory?: Array<{ role: string; content: string }>): Promise<AIQueryResult>`**

Implementation flow:

1. Build conversation context:

   - Include conversation history if provided
   - Add system context about being a WMS assistant
   - Add the user's message

2. Call Gemini API with:

   - The conversation/messages
   - Tool/function declarations
   - Model configured for function calling

3. Process the response:

   - Check if Gemini returned function calls
   - If yes: extract function calls and return them in `AIQueryResult`
   - If no: return the text response directly

4. Return `AIQueryResult` with:
   - `response`: The AI's text response
   - `toolCalls`: Array of tool calls if any (include name and arguments)
   - `data`: null initially (will be populated after tool execution)

**Requirements**:

- Use Gemini's function calling feature properly
- Handle both function-calling and conversational responses
- Include proper error handling for API calls
- Add retry logic for rate limits (optional but recommended)
- Add JSDoc comments explaining the AI interaction flow
- Use ES module imports with `.js` extensions
- Type the Gemini API responses properly
- Export the class

**Notes on Gemini Function Calling**:

- Function declarations should follow Gemini's schema format
- The model will decide when to call functions based on user input
- Multiple function calls may be returned in a single response
- Extract function name and arguments from the response for execution

---

## 3. Create Service Factory/Container (Optional but Recommended)

**File**: `src/server-app/services/ServiceContainer.ts`

Create a simple dependency injection container or factory:

**Purpose**: Wire up all services with their dependencies

**Implementation**:

- Initialize the database (AppDataSource)
- Create DatabaseService instance with the data source
- Create GeminiAIService instance with API key from environment
- Create QueryHandler instance (from domain) with both services
- Export a function `getServices()` that returns all service instances

**Example structure**:

```typescript
export async function getServices() {
  // Initialize database
  await initializeDatabase();

  // Create services
  const databaseService = new DatabaseService(AppDataSource);
  const aiService = new GeminiAIService(process.env.GEMINI_API_KEY);
  const queryHandler = new QueryHandler(aiService, databaseService);

  return { databaseService, aiService, queryHandler };
}
```

---

## 4. Environment Configuration

**File**: `.env.example`

Create an example environment file with:

```
GEMINI_API_KEY=your_api_key_here
DB_PATH=./wms-demo.db
PORT=3000
```

**Note**: Assume the actual `.env` file exists and is in `.gitignore`

---

## Requirements:

1. All files use ES module syntax with `.js` extensions in imports
2. DatabaseService must implement all methods from IDatabaseService interface
3. GeminiAIService must implement all methods from IAIService interface
4. Proper TypeScript typing throughout (no `any` unless necessary)
5. Error handling for both database and AI API calls
6. JSDoc comments explaining complex logic
7. Tool definitions must match Gemini's function calling schema format
8. Services should be testable and follow dependency injection pattern

---

## Expected Outcome:

After completing this phase, you should have:

- A fully functional DatabaseService that queries the SQLite database via TypeORM
- A GeminiAIService that processes natural language queries and returns tool calls
- All domain service interfaces properly implemented
- A service container/factory for easy dependency management
- Environment configuration setup

You should be able to:

1. Import and use DatabaseService to query the database
2. Call GeminiAIService with a question and get back tool calls
3. Wire everything together through the QueryHandler (from Phase 1.5)
4. Test the full flow: User question → AI determines tools → Execute queries → Return results

---

## Testing Checklist:

- [ ] DatabaseService implements all IDatabaseService methods correctly
- [ ] All database queries return proper data with relations
- [ ] GeminiAIService initializes with API key
- [ ] Gemini function calling works (test with a question like "Show me today's sales")
- [ ] Tool declarations match the expected format for Gemini
- [ ] Services can be instantiated through the container
- [ ] TypeScript compiles without errors
- [ ] Can test individual methods on each service

---

**Note**: In Phase 4, we'll create the Express server and EJS views to provide a web interface for this functionality.
