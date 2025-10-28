# WMS AI Query Demo

An AI-powered Warehouse Management System query interface using Express, EJS, and Google Gemini AI.

## Features

- 🤖 Natural language query processing with Google Gemini AI
- 📊 Interactive chat interface with real-time responses
- 📈 Data visualization (tables, cards, lists)
- 🏭 Warehouse management queries:
  - Today's sales and revenue
  - Product stock levels
  - Oldest inventory items
  - Customer deliveries
  - Monthly profitability reports

## Prerequisites

- Node.js (v18 or higher)
- Yarn package manager
- Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

## Installation

1. **Clone and install dependencies:**

   ```bash
   yarn install
   ```

2. **Set up environment variables:**

   Create a `.env` file in the root directory (copy from `.env.example`):

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Gemini API key:

   ```
   GEMINI_API_KEY=your_actual_api_key_here
   PORT=3000
   ```

3. **Seed the database (first time only):**
   ```bash
   yarn seed
   ```

## Usage

### Development Mode (with auto-reload)

```bash
yarn dev
```

This starts the server with hot-reload using `tsx watch`.

### Production Mode

1. **Build the TypeScript code:**

   ```bash
   yarn build
   ```

2. **Start the server:**
   ```bash
   yarn start
   ```

### Access the Application

Open your browser and navigate to:

- **Main App:** http://localhost:3000
- **Health Check:** http://localhost:3000/health

## Project Structure

```
src/
├── domain/                    # Domain layer
│   ├── entities/             # Domain entities
│   │   ├── Customer.ts
│   │   ├── Inventory.ts
│   │   ├── Product.ts
│   │   ├── Sale.ts
│   │   └── Warehouse.ts
│   ├── services/             # Service interfaces
│   │   ├── IAIService.ts
│   │   └── IDatabaseService.ts
│   ├── tools/                # AI function tools
│   │   ├── base.ts
│   │   ├── index.ts
│   │   ├── QueryCustomerDeliveriesTool.ts
│   │   ├── QueryLongestStockedProductsTool.ts
│   │   ├── QueryMonthlyProfitabilityTool.ts
│   │   ├── QueryProductStockTool.ts
│   │   └── QueryTodaysSalesTool.ts
│   ├── use-cases/            # Business logic
│   │   ├── QueryHandler.ts
│   │   └── types.ts
│   └── index.ts
│
└── server-app/               # Server application layer
    ├── database/             # TypeORM setup & schemas
    │   ├── schemas/
    │   │   ├── CustomerSchema.ts
    │   │   ├── InventorySchema.ts
    │   │   ├── ProductSchema.ts
    │   │   ├── SaleSchema.ts
    │   │   └── WarehouseSchema.ts
    │   ├── data-source.ts
    │   └── seed-helpers.ts
    ├── services/             # Service implementations
    │   ├── DatabaseService.ts
    │   ├── GeminiAIService.ts
    │   ├── ServiceContainer.ts
    │   └── index.ts
    ├── scripts/              # Utility scripts
    │   ├── seed-db.ts
    │   └── test-services.ts
    ├── routes/               # Express routes
    │   ├── index.ts
    │   └── api.ts
    ├── views/                # EJS templates
    │   ├── errors/
    │   │   ├── 404.ejs
    │   │   └── 500.ejs
    │   └── chat.ejs
    ├── public/               # Static assets
    │   ├── css/
    │   │   └── style.css
    │   └── js/
    │       └── chat.js
    ├── express-app.ts        # Express configuration
    └── server.ts             # Server entry point
```

## API Endpoints

### `GET /`

Main chat interface page

### `GET /health`

Health check endpoint

- Returns: `{ status: 'ok', timestamp: '...' }`

### `POST /api/query`

Process natural language query

- Request body: `{ query: string }`
- Response: `{ answer: string, data?: any, visualizationType?: string }`

## Example Queries

Try asking questions like:

- "Show me today's sales"
- "What products have been in stock the longest?"
- "What's my revenue for October 2025?"
- "How much stock do we have for Product A?"
- "Show me all deliveries for customer John Doe"

## Development Scripts

- `yarn build` - Compile TypeScript to JavaScript
- `yarn dev` - Start development server with auto-reload
- `yarn start` - Start production server
- `yarn seed` - Seed database with sample data
- `yarn test:services` - Test service implementations

## Technology Stack

- **Backend:** Node.js, Express 5, TypeScript
- **Frontend:** EJS templates, vanilla JavaScript, CSS
- **Database:** SQLite with TypeORM
- **AI:** Google Gemini AI
- **Dev Tools:** tsx, TypeScript

## Features

✅ Express server configuration with middleware  
✅ Route handlers for main page and API  
✅ EJS template system  
✅ Responsive chat interface  
✅ Client-side JavaScript for API communication  
✅ Loading states and error handling  
✅ Data visualization (tables, cards, lists)  
✅ Professional CSS styling  
✅ Mobile-friendly responsive design  
✅ Graceful server shutdown  
✅ SQLite database with TypeORM  
✅ Google Gemini AI integration  
✅ Natural language query processing  
✅ Tool-based AI function calling

## Troubleshooting

### "GEMINI_API_KEY environment variable is required"

- Make sure you've created a `.env` file with your API key
- Verify the API key is valid

### Database errors

- Run `yarn seed` to initialize the database
- Delete `warehouse.db` and run `yarn seed` again to reset

### Port already in use

- Change the `PORT` in your `.env` file
- Or stop the process using port 3000

## Potential Enhancements

Future improvements could include:

- Integration testing
- Additional query types
- Enhanced error handling
- Performance optimizations
- Deployment configuration
- User authentication
- Query history persistence
- Export functionality

---

**Built with ❤️ using Express, EJS, and Google Gemini AI**
