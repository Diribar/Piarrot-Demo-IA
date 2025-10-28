import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

/**
 * GET /
 * Main chat interface page
 */
router.get("/", (req: Request, res: Response) => {
  res.render("chat", {
    title: "WMS AI Query Demo",
  });
});

/**
 * GET /health
 * Health check endpoint for verifying server is running
 */
router.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

export default router;
