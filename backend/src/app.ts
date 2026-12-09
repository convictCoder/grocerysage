import cors from "cors";
import express, { ErrorRequestHandler } from "express";
import { dealsRouter, mealPlanRouter, recipesRouter } from "./routes/suggestions";
import { membershipsRouter } from "./routes/memberships";
import { shoppingListRouter } from "./routes/shopping-list";

export function createApp() {
  const app = express();
  const allowedOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:3000";

  app.use(cors({ origin: allowedOrigin }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_request, response) => response.json({ status: "ok" }));
  app.use("/api/memberships", membershipsRouter);
  app.use("/api/shopping-list", shoppingListRouter);
  app.use("/api/deals", dealsRouter);
  app.use("/api/meal-plan", mealPlanRouter);
  app.use("/api/recipes", recipesRouter);

  const handleError: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
      response.status(400).json({ error: "Request body must be valid JSON." });
      return;
    }
    if (error && typeof error === "object" && "name" in error && error.name === "ValidationError") {
      response.status(400).json({ error: "The submitted data is invalid." });
      return;
    }
    console.error("API request failed:", error);
    response.status(500).json({ error: "An unexpected server error occurred." });
  };
  app.use(handleError);

  return app;
}
