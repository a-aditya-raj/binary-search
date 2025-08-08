import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";
import { config } from "../utils/config";

export interface CustomError extends Error {
  statusCode?: number;
  code?: string | number;
  keyValue?: any;
  errors?: any;
}

/**
 * Global error handling middleware
 */
export const errorHandler = (
  error: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal Server Error";

  // Log error
  logger.error("Error Handler:", {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
    userId: (req as any).user?.id,
  });

  // Handle specific error types
  if (error.name === "ValidationError") {
    // Mongoose validation error
    statusCode = 400;
    const errors = Object.values(error.errors || {}).map((err: any) => ({
      field: err.path,
      message: err.message,
    }));
    message = "Validation Error";

    res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
    return;
  }

  if (error.name === "CastError") {
    // Mongoose cast error (invalid ObjectId)
    statusCode = 400;
    message = "Invalid ID format";
  }

  if (error.code === 11000) {
    // MongoDB duplicate key error
    statusCode = 409;
    const field = Object.keys(error.keyValue || {})[0];
    message = `${field} already exists`;
  }

  if (error.name === "JsonWebTokenError") {
    // JWT error
    statusCode = 401;
    message = "Invalid token";
  }

  if (error.name === "TokenExpiredError") {
    // JWT expired
    statusCode = 401;
    message = "Token expired";
  }

  if (error.name === "SyntaxError" && error.message.includes("JSON")) {
    // JSON parse error
    statusCode = 400;
    message = "Invalid JSON format";
  }

  // Prepare error response
  const errorResponse: any = {
    success: false,
    message,
  };

  // Include stack trace in development
  if (config.env === "development") {
    errorResponse.error = error.message;
    errorResponse.stack = error.stack;
  }

  res.status(statusCode).json(errorResponse);
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  const message = `Route ${req.originalUrl} not found`;

  logger.warn("404 Not Found:", {
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  });

  res.status(404).json({
    success: false,
    message,
  });
};

/**
 * Async error wrapper to catch async errors in route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Custom error class for throwing application-specific errors
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Helper function to create and throw an AppError
 */
export const throwError = (
  message: string,
  statusCode: number = 500
): never => {
  throw new AppError(message, statusCode);
};

/**
 * Database error handler
 */
export const handleDatabaseError = (error: any): AppError => {
  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((err: any) => err.message);
    return new AppError(`Validation Error: ${errors.join(", ")}`, 400);
  }

  if (error.name === "CastError") {
    return new AppError("Invalid ID format", 400);
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return new AppError(`${field} already exists`, 409);
  }

  return new AppError("Database operation failed", 500);
};

/**
 * Authentication error handler
 */
export const handleAuthError = (error: any): AppError => {
  if (error.name === "JsonWebTokenError") {
    return new AppError("Invalid token", 401);
  }

  if (error.name === "TokenExpiredError") {
    return new AppError("Token expired", 401);
  }

  return new AppError("Authentication failed", 401);
};

/**
 * Validation error handler
 */
export const handleValidationError = (error: any): AppError => {
  if (error.details) {
    // Joi validation error
    const errors = error.details.map((detail: any) => detail.message);
    return new AppError(`Validation Error: ${errors.join(", ")}`, 400);
  }

  return new AppError("Validation failed", 400);
};

/**
 * Network/External service error handler
 */
export const handleNetworkError = (error: any): AppError => {
  if (error.code === "ECONNREFUSED") {
    return new AppError("Service unavailable", 503);
  }

  if (error.code === "ETIMEDOUT") {
    return new AppError("Request timeout", 408);
  }

  if (error.code === "ENOTFOUND") {
    return new AppError("Service not found", 503);
  }

  return new AppError("External service error", 502);
};

/**
 * File upload error handler
 */
export const handleFileUploadError = (error: any): AppError => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return new AppError("File too large", 413);
  }

  if (error.code === "LIMIT_FILE_COUNT") {
    return new AppError("Too many files", 413);
  }

  if (error.code === "LIMIT_UNEXPECTED_FILE") {
    return new AppError("Unexpected file field", 400);
  }

  return new AppError("File upload failed", 400);
};
