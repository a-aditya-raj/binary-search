import rateLimit from "express-rate-limit";
import { Request, Response } from "express";
import { config } from "../utils/config";
import { logger, logSecurityEvent } from "../utils/logger";

/**
 * Custom rate limit handler
 */
const rateLimitHandler = (req: Request, res: Response): void => {
  const ip = req.ip || req.connection.remoteAddress || "unknown";
  const userId = (req as any).user?.id;

  logSecurityEvent("RATE_LIMIT_EXCEEDED", userId, ip, {
    endpoint: req.path,
    method: req.method,
    userAgent: req.get("User-Agent"),
  });

  logger.warn("Rate limit exceeded", {
    ip,
    userId,
    endpoint: req.path,
    method: req.method,
  });

  res.status(429).json({
    success: false,
    message: "Too many requests. Please try again later.",
    error: "Rate limit exceeded",
  });
};

/**
 * Custom key generator that considers both IP and user ID
 */
const generateKey = (req: Request): string => {
  const ip = req.ip || req.connection.remoteAddress || "unknown";
  const userId = (req as any).user?.id;

  // If user is authenticated, use userId + IP, otherwise just IP
  return userId ? `${userId}:${ip}` : ip;
};

/**
 * General rate limiter for all requests
 */
export const generalRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs, // 15 minutes
  max: config.rateLimit.maxRequests, // 100 requests per window
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: generateKey,
  handler: rateLimitHandler,
  skip: (req: Request): boolean => {
    // Skip rate limiting for health checks
    return req.path === "/health" || req.path === "/api/health";
  },
});

/**
 * Strict rate limiter for authentication endpoints
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: "Too many authentication attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    // For auth endpoints, use IP + email if available
    const ip = req.ip || req.connection.remoteAddress || "unknown";
    const email = req.body?.email;
    return email ? `auth:${email}:${ip}` : `auth:${ip}`;
  },
  handler: rateLimitHandler,
  skipSuccessfulRequests: true, // Only count failed attempts
});

/**
 * Password reset rate limiter
 */
export const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 attempts per hour
  message: "Too many password reset attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const ip = req.ip || req.connection.remoteAddress || "unknown";
    const email = req.body?.email;
    return email ? `reset:${email}:${ip}` : `reset:${ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * Code submission rate limiter
 */
export const submissionRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // 10 submissions per 5 minutes
  message: "Too many code submissions, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const userId = (req as any).user?.id;
    const ip = req.ip || req.connection.remoteAddress || "unknown";
    return userId ? `submit:${userId}` : `submit:${ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * Contest creation rate limiter
 */
export const contestCreationRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 contests per hour
  message: "Too many contests created, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const userId = (req as any).user?.id;
    return userId ? `contest:${userId}` : `contest:${req.ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * Friend request rate limiter
 */
export const friendRequestRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 friend requests per hour
  message: "Too many friend requests sent, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const userId = (req as any).user?.id;
    return userId ? `friend:${userId}` : `friend:${req.ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * Chat message rate limiter
 */
export const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 messages per minute
  message: "Too many messages sent, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const userId = (req as any).user?.id;
    return userId ? `chat:${userId}` : `chat:${req.ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * API rate limiter for external API calls
 */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  message: "API rate limit exceeded, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: generateKey,
  handler: rateLimitHandler,
});

/**
 * File upload rate limiter
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 uploads per 15 minutes
  message: "Too many file uploads, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const userId = (req as any).user?.id;
    return userId ? `upload:${userId}` : `upload:${req.ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * Search rate limiter
 */
export const searchRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  message: "Too many search requests, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: generateKey,
  handler: rateLimitHandler,
});

/**
 * Admin action rate limiter
 */
export const adminRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 50, // 50 admin actions per 5 minutes
  message: "Too many admin actions, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const userId = (req as any).user?.id;
    return userId ? `admin:${userId}` : `admin:${req.ip}`;
  },
  handler: rateLimitHandler,
});

/**
 * WebSocket connection rate limiter
 */
export const websocketRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 connections per minute
  message: "Too many WebSocket connections, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: generateKey,
  handler: rateLimitHandler,
});

/**
 * Custom rate limiter factory
 */
export const createRateLimiter = (options: {
  windowMs: number;
  max: number;
  message?: string;
  keyPrefix?: string;
  skipSuccessfulRequests?: boolean;
}) => {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: options.message || "Rate limit exceeded",
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request): string => {
      const baseKey = generateKey(req);
      return options.keyPrefix ? `${options.keyPrefix}:${baseKey}` : baseKey;
    },
    handler: rateLimitHandler,
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
  });
};
