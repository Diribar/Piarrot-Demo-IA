import { Router } from "express";
import type { Request, Response } from "express";
import { ServiceContainer } from "../services/ServiceContainer.js";

const router = Router();

/**
 * POST /api/query
 * Process user query through the AI system
 *
 * Request body: { query: string }
 * Response: { answer: string, data?: any, visualizationType?: string }
 */
router.post("/query", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const { query } = req.body;

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Query parameter is required and must be a non-empty string",
      });
    }

    console.log(`[API] Processing query: "${query}"`);

    // Get QueryHandler from service container
    const serviceContainer = ServiceContainer.getInstance();
    const queryHandler = serviceContainer.getQueryHandler();

    // Process the query
    const result = await queryHandler.handleQuery(query);

    console.log(`[API] Query processed successfully`);

    // Return the result
    return res.json({
      answer: result.answer,
      data: result.data,
      visualizationType: result.visualizationType,
    });
  } catch (error) {
    console.error("[API] Error processing query:", error);

    // Return error response
    return res.status(500).json({
      error: "Internal Server Error",
      message:
        error instanceof Error ? error.message : "Failed to process query",
    });
  }
});

export default router;
