import express, { Express, Router } from "express";
import request from "supertest";
import { errorHandler } from "../../src/middleware/error.middleware.js";
import { notFoundHandler } from "../../src/middleware/not-found.middleware.js";

export function createApiTestApp(registerRoutes?: (router: Router) => void): Express {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      service: "@payroll/api",
      status: "ok",
    });
  });

  if (registerRoutes) {
    const router = Router();
    registerRoutes(router);
    app.use(router);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export function apiRequest(app: Express) {
  return request(app);
}
