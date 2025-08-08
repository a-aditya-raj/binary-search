import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/authService";
import { logger, logSecurityEvent } from "../utils/logger";

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        username: string;
        [key: string]: any;
      };
    }
  }
}

/**
 * Authentication middleware to verify JWT tokens
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        success: false,
        message: "Access token is required",
      });
      return;
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.substring(7)
      : authHeader;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Access token is required",
      });
      return;
    }

    // Verify token and get user
    const user = await AuthService.verifyTokenAndGetUser(token);

    // Add user to request object
    req.user = {
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      profile: user.profile,
      stats: user.stats,
    };

    next();
  } catch (error: any) {
    const ip = req.ip || req.connection.remoteAddress || "unknown";
    logSecurityEvent("AUTHENTICATION_FAILED", undefined, ip, {
      reason: error.message,
      endpoint: req.path,
    });

    logger.error("Authentication middleware error:", error);

    const statusCode = error.message.includes("expired") ? 401 : 401;
    const message = error.message.includes("expired")
      ? "Token expired"
      : "Invalid or malformed token";

    res.status(statusCode).json({
      success: false,
      message,
      error: error.message,
    });
  }
};

/**
 * Optional authentication middleware (doesn't fail if no token)
 */
export const optionalAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      // No token provided, continue without user
      next();
      return;
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.substring(7)
      : authHeader;

    if (!token) {
      // No token provided, continue without user
      next();
      return;
    }

    try {
      // Try to verify token and get user
      const user = await AuthService.verifyTokenAndGetUser(token);

      // Add user to request object
      req.user = {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        profile: user.profile,
        stats: user.stats,
      };
    } catch (error) {
      // Token is invalid, but we continue without user
      logger.warn("Optional authentication failed:", error);
    }

    next();
  } catch (error: any) {
    logger.error("Optional authentication middleware error:", error);
    // Continue without user even if there's an error
    next();
  }
};

/**
 * Authorization middleware to check if user has required permissions
 */
export const authorize = (permissions: string[] = []) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      // For now, we don't have a complex permission system
      // This can be extended in the future to check user roles/permissions

      // Basic checks based on user status
      const user = await AuthService.getUserById(req.user.id);

      if (!user) {
        res.status(401).json({
          success: false,
          message: "User not found",
        });
        return;
      }

      if (!user.isActive) {
        res.status(403).json({
          success: false,
          message: "Account is inactive",
        });
        return;
      }

      // Future: Add role-based permission checking here
      // For example:
      // if (permissions.length > 0 && !user.permissions.some(p => permissions.includes(p))) {
      //   res.status(403).json({
      //     success: false,
      //     message: 'Insufficient permissions'
      //   });
      //   return;
      // }

      next();
    } catch (error: any) {
      logger.error("Authorization middleware error:", error);

      res.status(500).json({
        success: false,
        message: "Authorization check failed",
        error: error.message,
      });
    }
  };
};

/**
 * Middleware to check if user owns a resource
 */
export const requireOwnership = (resourceIdParam: string = "id") => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      const resourceId = req.params[resourceIdParam];
      const userId = req.user.id;

      // For user resources, check if the user is accessing their own resource
      if (resourceIdParam === "userId" || resourceIdParam === "id") {
        if (resourceId !== userId) {
          logSecurityEvent("UNAUTHORIZED_ACCESS_ATTEMPT", userId, req.ip, {
            resourceId,
            endpoint: req.path,
          });

          res.status(403).json({
            success: false,
            message: "Access denied: You can only access your own resources",
          });
          return;
        }
      }

      next();
    } catch (error: any) {
      logger.error("Ownership check middleware error:", error);

      res.status(500).json({
        success: false,
        message: "Ownership check failed",
        error: error.message,
      });
    }
  };
};

/**
 * Middleware to check if user is admin
 */
export const requireAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // Future: Add admin role checking
    // For now, we'll assume no admin system is implemented
    // This can be extended when user roles are added

    res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  } catch (error: any) {
    logger.error("Admin check middleware error:", error);

    res.status(500).json({
      success: false,
      message: "Admin check failed",
      error: error.message,
    });
  }
};

/**
 * Middleware to validate JWT token format
 */
export const validateTokenFormat = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (authHeader && !authHeader.startsWith("Bearer ")) {
    res.status(400).json({
      success: false,
      message: "Invalid token format. Use Bearer <token>",
    });
    return;
  }

  next();
};

/**
 * Middleware to log authentication attempts
 */
export const logAuthAttempt = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const ip = req.ip || req.connection.remoteAddress || "unknown";
  const userAgent = req.get("User-Agent") || "unknown";

  logger.info("Authentication attempt", {
    ip,
    userAgent,
    endpoint: req.path,
    method: req.method,
  });

  next();
};
