# WMS AI Query Demo - Phase 4 Complete ✅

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
├── domain/                    # Domain layer (Phase 1 & 1.5)
│   ├── entities/             # TypeORM entities
│   ├── services/             # Service interfaces
│   ├── tools/                # AI function tools
│   └── use-cases/            # Business logic
│
└── server-app/               # Server layer (Phases 2-4)
    ├── database/             # TypeORM setup & schemas (Phase 2)
    ├── services/             # Service implementations (Phase 3)
    ├── scripts/              # Utility scripts (Phase 3)
    ├── routes/               # Express routes (Phase 4)
    │   ├── index.ts         # Main routes
    │   └── api.ts           # API routes
    ├── views/                # EJS templates (Phase 4)
    │   ├── layout.ejs       # Main layout
    │   └── chat.ejs         # Chat interface
    ├── public/               # Static files (Phase 4)
    │   ├── css/
    │   │   └── style.css    # Styles
    │   └── js/
    │       └── chat.js      # Client-side logic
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

## Features Implemented (Phase 4)

✅ Express server configuration with middleware  
✅ Route handlers for main page and API  
✅ EJS template system with layout  
✅ Responsive chat interface  
✅ Client-side JavaScript for API communication  
✅ Loading states and error handling  
✅ Data visualization (tables, cards, lists)  
✅ Professional CSS styling  
✅ Mobile-friendly responsive design  
✅ Graceful server shutdown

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

## Next Steps (Phase 5)

Phase 5 will focus on:

- Integration testing
- Additional query types
- Enhanced error handling
- Performance optimizations
- Deployment configuration

---

**Built with ❤️ using Express, EJS, and Google Gemini AI**
