import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./utils/config";
import { database } from "./utils/database";
import { logger, createRequestLogger } from "./utils/logger";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { generalRateLimiter } from "./middleware/rateLimiter";

// Route imports
import authRoutes from "./routes/auth";
import problemRoutes from "./routes/problems";
import executeRoutes from "./routes/execute";

// Create Express app
const app = express();

/**
 * Security middleware
 */
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "ws:", "wss:"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
  })
);

/**
 * CORS configuration
 */
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      // In production, you should maintain a whitelist of allowed origins
      const allowedOrigins = [
        config.websocket.corsOrigin,
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
      ];

      if (config.env === "development" || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

/**
 * Request parsing middleware
 */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/**
 * Request logging
 */
app.use(createRequestLogger());

/**
 * Rate limiting
 */
app.use(generalRateLimiter);

/**
 * Health check endpoint
 */
app.get("/health", async (req, res) => {
  try {
    let dbHealth;
    try {
      dbHealth = await database.healthCheck();
    } catch (dbError: any) {
      dbHealth = {
        status: "disconnected",
        message: "Database connection not available",
        error: dbError.message,
      };
    }

    res.status(200).json({
      success: true,
      message: "Server is healthy",
      data: {
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.env,
        database: dbHealth,
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
          external: Math.round(process.memoryUsage().external / 1024 / 1024),
        },
        cpu: process.cpuUsage(),
      },
    });
  } catch (error: any) {
    res.status(503).json({
      success: false,
      message: "Server is unhealthy",
      error: error.message,
    });
  }
});

/**
 * API Routes
 */
app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/execute", executeRoutes);

// TODO: Add other routes as they are implemented
// app.use('/api/contests', contestRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/submissions', submissionRoutes);

/**
 * Welcome endpoint
 */
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Collaborative Coding Platform API",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      auth: "/api/auth",
      problems: "/api/problems",
      contests: "/api/contests",
      users: "/api/users",
      submissions: "/api/submissions",
    },
  });
});

/**
 * Error handling middleware
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start server
 */
const startServer = async (): Promise<void> => {
  let databaseConnected = false;

  try {
    // Try to connect to database
    await database.connect();
    await database.createIndexes();
    databaseConnected = true;
    logger.info("Database connected successfully");
  } catch (error) {
    if (config.env === "development") {
      logger.warn(
        "Database connection failed in development mode. Server will start without database:",
        {
          error: error.message,
          suggestion:
            "To fix this, either start MongoDB locally or use MongoDB Atlas",
        }
      );
    } else {
      logger.error("Failed to connect to database in production:", error);
      process.exit(1);
    }
  }

  try {
    // Start listening
    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`, {
        environment: config.env,
        port: config.port,
        databaseConnected,
        timestamp: new Date().toISOString(),
      });

      if (!databaseConnected && config.env === "development") {
        logger.info(
          "🔧 Development mode: Server started without database connection"
        );
        logger.info("📋 To connect a database:");
        logger.info(
          "   1. Start MongoDB with Docker: docker run -d -p 27017:27017 --name mongodb-dev mongo:7.0"
        );
        logger.info("   2. Or use MongoDB Atlas cloud database");
        logger.info(
          "   3. Or install MongoDB locally with: brew install mongodb/brew/mongodb-community"
        );
      }
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown
 */
const gracefulShutdown = async (signal: string): Promise<void> => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);

  try {
    // Close database connection
    await database.disconnect();

    logger.info("Graceful shutdown completed");
    process.exit(0);
  } catch (error) {
    logger.error("Error during graceful shutdown:", error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Start the server
startServer();

export default app;
