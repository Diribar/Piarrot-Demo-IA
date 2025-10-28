import express from "express";
import type { Request, Response, NextFunction } from "express";
import path from "path";
import { fileURLToPath } from "url";
import indexRoutes from "./routes/index.js";
import apiRoutes from "./routes/api.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Express application
const app = express();

// Middleware configuration
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Register routes
app.use("/", indexRoutes);
app.use("/api", apiRoutes);

// 404 Handler - catch requests to unknown routes
app.use((req: Request, res: Response) => {
  if (req.path.startsWith("/api/")) {
    // API routes return JSON
    res.status(404).json({
      error: "Not Found",
      message: `API endpoint ${req.path} not found`,
    });
  } else {
    // Other routes render error page or return HTML
    res.status(404).render("errors/404");
  }
});

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", err.message);
  console.error(err.stack);

  if (req.path.startsWith("/api/")) {
    // API routes return JSON error
    res.status(500).json({
      error: "Internal Server Error",
      message:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Something went wrong",
    });
  } else {
    // Other routes return HTML error
    res.status(500).render("errors/500");
  }
});

export default app;
