# Phase 4: Express Server & EJS Frontend - Detailed Implementation Prompt

**Context**: This is Phase 4 of building an AI-powered WMS query demo. We have completed the domain layer with an improved tool registry pattern, database setup with TypeORM, and service implementations. Now we need to create the web interface using Express and EJS to allow users to interact with the AI query system through a chat interface.

**Current Project Structure**:

```
src/
├── domain/
│   ├── entities/          (completed - Phase 1)
│   ├── services/          (completed - Phase 1)
│   ├── tools/             (completed - Phase 1.5 - improved architecture)
│   └── use-cases/         (completed - Phase 1 & 1.5)
└── server-app/
    ├── database/          (completed - Phase 2)
    ├── services/          (completed - Phase 3)
    ├── scripts/           (completed - Phase 3)
    ├── routes/            (to be created)
    ├── views/             (to be created)
    └── public/            (to be created)
```

**Technologies**: Express 5.x, EJS, vanilla JavaScript, CSS

**Dependencies**: Already installed - `express@^5.1.0`, `ejs@^3.1.10`

---

## Task: Create Express Server and EJS Frontend

Build a complete web application with Express backend routes and EJS-rendered frontend for a chat-based query interface.

---

## 1. Express Application Setup

**File**: `src/server-app/express-app.ts`

Create the Express application configuration:

**Requirements**:

1. Import Express and create app instance
2. Configure middleware:
   - `express.json()` for parsing JSON bodies
   - `express.urlencoded({ extended: true })` for form data
   - `express.static()` for serving static files from `public` directory
3. Set up EJS as view engine:
   - Set `view engine` to `ejs`
   - Set `views` directory to the views folder path
4. Import and register routes (to be created next)
5. Add error handling middleware:
   - Catch 404s for unknown routes
   - Global error handler that returns JSON for API routes and renders error page for others
6. Export the Express app instance (don't start the server here)

**Error Handling**:

- For `/api/*` routes: return JSON error response
- For other routes: render an error page or return HTML
- Log errors to console for debugging

---

## 2. Create Routes

### **File**: `src/server-app/routes/index.ts`

Create routes for serving the main chat page:

**Routes to implement**:

1. **`GET /`** - Main chat interface

   - Render the chat view (`chat.ejs`)
   - Pass initial data if needed (e.g., page title)

2. **`GET /health`** - Health check endpoint
   - Return JSON: `{ status: 'ok', timestamp: new Date().toISOString() }`
   - Useful for verifying server is running

**Export**: Export a Router instance with these routes

---

### **File**: `src/server-app/routes/api.ts`

Create API routes for handling queries:

**Routes to implement**:

1. **`POST /api/query`** - Process user query
   - Accept JSON body with: `{ query: string }`
   - Validate that query is provided and is a non-empty string
   - Get QueryHandler from service container
   - Call `queryHandler.handleQuery(query)`
   - Return JSON response: `{ answer: string, data?: any, visualizationType?: string }`
   - Handle errors and return appropriate error responses (400, 500)

**Implementation Details**:

- Import ServiceContainer or inject QueryHandler via dependency injection
- Add request validation (check query parameter exists)
- Proper error handling with meaningful error messages
- Set appropriate HTTP status codes
- Add request/response logging for debugging

**Export**: Export a Router instance with API routes

---

## 3. Create EJS Views

### **File**: `src/server-app/views/layout.ejs`

Create the main layout template that other views will extend:

**Structure**:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>WMS AI Query Demo</title>
    <link rel="stylesheet" href="/css/style.css" />
  </head>
  <body>
    <header>
      <h1>🏭 Warehouse Management AI Assistant</h1>
      <p>Ask questions about your warehouse data</p>
    </header>

    <main><%- body %></main>

    <footer>
      <p>Powered by Google Gemini AI</p>
    </footer>

    <script src="/js/chat.js"></script>
  </body>
</html>
```

**Notes**:

- The `<%- body %>` will be replaced with content from child views
- Include links to CSS and JavaScript files
- Keep it simple and clean

---

### **File**: `src/server-app/views/chat.ejs`

Create the chat interface view:

**Structure**:

```html
<div class="chat-container">
  <!-- Chat messages area -->
  <div id="chat-messages" class="chat-messages">
    <!-- Welcome message -->
    <div class="message assistant-message">
      <div class="message-content">
        <p>👋 Hello! I'm your WMS AI assistant. I can help you with:</p>
        <ul>
          <li>Today's sales and revenue</li>
          <li>Product stock levels</li>
          <li>Products with the oldest inventory</li>
          <li>Customer deliveries by date</li>
          <li>Monthly profitability reports</li>
        </ul>
        <p>What would you like to know?</p>
      </div>
    </div>
  </div>

  <!-- Example questions -->
  <div class="example-questions">
    <button class="example-btn" data-query="Show me today's sales">
      Today's sales
    </button>
    <button
      class="example-btn"
      data-query="What products have been in stock the longest?"
    >
      Oldest stock
    </button>
    <button
      class="example-btn"
      data-query="What's my revenue for October 2025?"
    >
      Monthly revenue
    </button>
  </div>

  <!-- Input area -->
  <div class="chat-input-container">
    <form id="chat-form">
      <input
        type="text"
        id="user-input"
        placeholder="Ask a question about your warehouse..."
        autocomplete="off"
        required
      />
      <button type="submit" id="send-button">Send</button>
    </form>
  </div>
</div>
```

**Features**:

- Chat messages display area that can be scrolled
- Example question buttons for quick access
- Input form with text field and submit button
- Clean, simple structure

---

## 4. Create Client-Side JavaScript

**File**: `src/server-app/public/js/chat.js`

Create the client-side chat functionality:

**Requirements**:

1. **DOM Element References**:

   - Get references to chat form, input field, messages container, example buttons

2. **Event Handlers**:

   - Form submit handler to send query
   - Example button click handlers to populate input
   - Prevent default form submission

3. **sendQuery() Function**:

   - Get user input from text field
   - Validate input is not empty
   - Display user message in chat
   - Show loading indicator
   - Make POST request to `/api/query` with fetch API
   - Handle response and display assistant message
   - Handle errors gracefully
   - Clear input field after sending

4. **UI Update Functions**:

   - `addUserMessage(message)` - Add user message bubble to chat
   - `addAssistantMessage(answer, data, visualizationType)` - Add AI response
   - `addLoadingIndicator()` - Show "thinking..." animation
   - `removeLoadingIndicator()` - Remove loading animation
   - `scrollToBottom()` - Auto-scroll chat to latest message

5. **Data Visualization**:
   - Handle different visualization types:
     - `table` - Render data as HTML table
     - `card` - Display as info cards
     - `list` - Show as bulleted/numbered list
   - Format numbers (currency, decimals)
   - Format dates nicely

**Implementation Notes**:

- Use modern JavaScript (ES6+)
- Use fetch API for HTTP requests
- Handle JSON parsing errors
- Add appropriate error messages for network failures
- Auto-focus input after sending message
- Consider adding Enter key to send (Shift+Enter for new line if needed)

**Example Structure**:

```javascript
// DOM elements
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const exampleButtons = document.querySelectorAll(".example-btn");

// Event listeners
chatForm.addEventListener("submit", handleSubmit);
exampleButtons.forEach((btn) =>
  btn.addEventListener("click", handleExampleClick)
);

async function handleSubmit(e) {
  e.preventDefault();
  const query = userInput.value.trim();
  if (!query) return;

  await sendQuery(query);
}

async function sendQuery(query) {
  // Implementation here
}

function addUserMessage(message) {
  // Implementation here
}

function addAssistantMessage(answer, data, visualizationType) {
  // Implementation here
}

// ... other functions
```

---

## 5. Create CSS Styling

**File**: `src/server-app/public/css/style.css`

Create styling for the chat interface:

**Requirements**:

1. **Global Styles**:

   - Reset margins/padding
   - Set font family (clean, readable - e.g., system fonts)
   - Set background color (light, professional)
   - Box-sizing: border-box

2. **Header Styles**:

   - Centered text
   - Appropriate padding and margins
   - Nice color scheme

3. **Chat Container**:

   - Max width (e.g., 900px)
   - Centered on page
   - Appropriate padding
   - Background with slight shadow

4. **Chat Messages Area**:

   - Scrollable container with max height
   - Padding and spacing
   - Overflow handling

5. **Message Bubbles**:

   - Different styles for user vs assistant messages
   - User messages: aligned right, distinct color (e.g., blue)
   - Assistant messages: aligned left, distinct color (e.g., gray/white)
   - Rounded corners
   - Padding and margin
   - Max width with word wrap

6. **Input Area**:

   - Fixed or sticky to bottom
   - Flexbox layout for input + button
   - Input field takes most space
   - Button has clear styling
   - Focus states

7. **Example Questions**:

   - Button styling
   - Hover effects
   - Spacing between buttons

8. **Loading Indicator**:

   - Simple animation (e.g., three dots, spinner)
   - Indicate AI is "thinking"

9. **Tables and Data Display**:

   - Clean table styling with borders
   - Striped rows for readability
   - Responsive design
   - Card styling for non-table data

10. **Responsive Design**:
    - Mobile-friendly (stack elements on small screens)
    - Adjust font sizes
    - Touch-friendly button sizes

**Color Scheme Suggestion**:

- Primary: Blue (#4A90E2)
- User messages: Light blue (#E3F2FD)
- Assistant messages: Light gray (#F5F5F5)
- Background: Off-white (#FAFAFA)
- Text: Dark gray (#333)
- Accents: Green for success, Red for errors

---

## 6. Route Registration

Update `src/server-app/express-app.ts` to register the routes:

```typescript
import indexRoutes from "./routes/index.js";
import apiRoutes from "./routes/api.js";

// ... other setup ...

app.use("/", indexRoutes);
app.use("/api", apiRoutes);

// ... error handlers ...
```

---

## Requirements:

1. All TypeScript files use ES module syntax with `.js` extensions in imports
2. EJS templates should be clean and semantic HTML5
3. Client-side JavaScript should be vanilla JS (no frameworks)
4. CSS should be responsive and mobile-friendly
5. Proper error handling on both client and server
6. Loading states to improve UX
7. Routes should use dependency injection for services (don't create new instances)
8. Add comments explaining key functionality

---

## Expected Outcome:

After completing this phase, you should have:

- A fully functional Express server with proper middleware configuration
- Routes for serving the main page and handling API requests
- A clean, responsive chat interface built with EJS
- Client-side JavaScript that handles user interactions and API calls
- Professional CSS styling for a polished look
- Ability to ask questions and see AI-generated responses with data visualization

You should be able to:

1. Start the Express server
2. Open browser to `http://localhost:3000`
3. See the chat interface
4. Type questions or click example questions
5. See loading indicator while processing
6. Get AI responses with formatted data (tables, cards, lists)
7. Have a smooth chat experience

---

## Testing Checklist:

- [ ] Express app starts without errors
- [ ] Main page loads at `/`
- [ ] Health check endpoint responds at `/health`
- [ ] Can submit queries via the form
- [ ] Example question buttons work
- [ ] Loading indicator shows during API call
- [ ] Responses display correctly with different visualization types
- [ ] Tables render properly for sales data
- [ ] Error handling works (try invalid queries)
- [ ] UI is responsive on different screen sizes
- [ ] CSS styles look professional and clean
- [ ] Auto-scroll works when new messages arrive

---

**Note**: In Phase 5, we'll create the main entry point that initializes the database, seeds data if needed, and starts this Express server.
