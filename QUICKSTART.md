# Quick Start Guide - Phase 4

## 🚀 Get Started in 3 Steps

### Step 1: Configure Environment

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Google Gemini API key:

   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

   Get your API key here: https://aistudio.google.com/app/apikey

### Step 2: Initialize Database

Run the seed script to populate the database with sample data:

```bash
yarn seed
```

You should see output like:

```
✅ Database initialized successfully
✅ Seeded 5 warehouses
✅ Seeded 20 products
✅ Seeded 50 customers
...
```

### Step 3: Start the Server

For development (with auto-reload):

```bash
yarn dev
```

For production:

```bash
yarn build
yarn start
```

The server will start at: **http://localhost:3000**

## 🎯 Testing the Application

### 1. Open Your Browser

Navigate to: http://localhost:3000

### 2. Try Example Queries

Click one of the example question buttons, or type your own:

- **Today's Sales**: "Show me today's sales"
- **Stock Levels**: "What's the stock level for Product A?"
- **Oldest Inventory**: "What products have been in stock the longest?"
- **Monthly Revenue**: "What's my revenue for October 2025?"
- **Customer Deliveries**: "Show me all deliveries for John Doe"

### 3. Check the Response

You should see:

1. ⏳ Loading indicator while processing
2. 🤖 AI-generated answer
3. 📊 Data visualization (table, cards, or list)

## 📋 Testing Checklist

Use this checklist to verify everything works:

- [ ] Server starts without errors
- [ ] Main page loads at http://localhost:3000
- [ ] Health check works at http://localhost:3000/health
- [ ] Can type a question in the input field
- [ ] Example question buttons work
- [ ] Loading indicator appears when submitting
- [ ] AI responses display correctly
- [ ] Data tables render properly
- [ ] Error handling works (try: "invalid query xyz123")
- [ ] UI is responsive (resize browser window)
- [ ] Can ask multiple questions in a row
- [ ] Chat auto-scrolls to new messages

## 🔧 Troubleshooting

### Server won't start

**Error: "GEMINI_API_KEY environment variable is required"**

- Solution: Make sure `.env` file exists and contains valid API key

**Error: "Port 3000 already in use"**

- Solution: Change PORT in `.env` or stop the other process

### Database issues

**Error: "SQLITE_ERROR: no such table"**

- Solution: Run `yarn seed` to initialize database

**Want to reset data?**

- Delete `wms-demo.db` file
- Run `yarn seed` again

### Chat not working

**Messages not sending**

- Check browser console for errors (F12)
- Verify server is running
- Check network tab in DevTools

**API errors**

- Check server terminal for error logs
- Verify database is initialized
- Check API key is valid

## 🎨 UI Features

### Chat Interface

- Clean, modern design
- Responsive layout (works on mobile)
- Message bubbles (user vs assistant)
- Auto-scroll to latest message

### Data Visualization

- **Tables**: For sales data, inventory lists
- **Cards**: For summary information
- **Lists**: For simple data display

### User Experience

- Loading indicators
- Example questions for quick access
- Error messages when something goes wrong
- Smooth animations

## 📊 Expected Behavior

### Query Flow

1. User types question or clicks example
2. Input disabled, loading indicator shows
3. Request sent to `/api/query`
4. AI processes query using tools
5. Response returned with answer and data
6. Chat displays formatted response
7. Input re-enabled, ready for next query

### Sample Interaction

**User**: "Show me today's sales"

**AI Response**:

```
Here are today's sales:

[TABLE with columns: Product, Quantity, Total]
Product A | 5 units | $125.00
Product B | 3 units | $89.97
...

Total Revenue: $214.97
```

## 🛠️ Development Tips

### Watch Mode

Use `yarn dev` for development - it automatically restarts on file changes

### Debug Logging

Server logs show:

- Incoming API requests
- Query processing steps
- Tool executions
- Errors with stack traces

### Testing Different Queries

Try queries that:

- ✅ Match exact tool capabilities
- ❌ Are vague or unclear
- ❌ Request unavailable data
- ✅ Use different date formats

## 🎯 Success Criteria

You've successfully completed Phase 4 if:

1. ✅ Server starts and runs without errors
2. ✅ Chat interface loads and looks professional
3. ✅ Can submit queries and get AI responses
4. ✅ Data displays correctly in tables/cards/lists
5. ✅ Loading states work properly
6. ✅ Error handling is graceful
7. ✅ UI is responsive on mobile
8. ✅ Multiple queries work in sequence

## 🚀 Next Steps

After verifying Phase 4 works:

1. **Explore different queries**: Test the AI's understanding
2. **Check mobile view**: Resize browser to test responsiveness
3. **Review code**: Understand the architecture
4. **Customize styling**: Modify colors, fonts, layout
5. **Add features**: Extend with new query types

---

**Questions?** Check the main [README.md](./README.md) for more details.
