import "dotenv/config";
import app from "./express-app.js";
import { ServiceContainer } from "./services/ServiceContainer.js";

const PORT = process.env.PORT || 3000;

/**
 * Start the Express server and initialize all services
 */
async function startServer() {
  try {
    console.log("🚀 Starting WMS AI Query Demo Server...\n");

    // Initialize service container (database, AI service, etc.)
    console.log("📦 Initializing services...");
    const serviceContainer = ServiceContainer.getInstance();
    await serviceContainer.initialize();

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log("\n✅ Server started successfully!");
      console.log(`🌐 Server running at: http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log("\n💡 Press Ctrl+C to stop the server\n");
    });

    // Graceful shutdown handler
    const shutdown = async () => {
      console.log("\n\n🛑 Shutting down gracefully...");

      // Close Express server
      server.close(() => {
        console.log("✅ HTTP server closed");
      });

      // Close database and services
      await serviceContainer.close();

      console.log("👋 Goodbye!\n");
      process.exit(0);
    };

    // Handle shutdown signals
    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    console.error("\n❌ Failed to start server:", error);
    console.error(error instanceof Error ? error.stack : error);
    process.exit(1);
  }
}

// Start the server
startServer();
