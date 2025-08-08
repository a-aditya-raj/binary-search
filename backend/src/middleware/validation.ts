import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { logger } from "../utils/logger";

/**
 * Generic validation middleware factory
 */
export const validate = (
  schema: Joi.ObjectSchema,
  source: "body" | "query" | "params" = "body"
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const dataToValidate = req[source];

    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false, // Show all validation errors
      stripUnknown: true, // Remove unknown properties
      convert: true, // Convert types (e.g., string to number)
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message.replace(/"/g, ""), // Remove quotes from error messages
        value: detail.context?.value,
      }));

      logger.warn("Validation error", {
        source,
        errors,
        url: req.url,
        method: req.method,
        userId: (req as any).user?.id,
      });

      res.status(400).json({
        success: false,
        message: "Validation error",
        errors,
      });
      return;
    }

    // Replace original data with validated and sanitized data
    req[source] = value;
    next();
  };
};

/**
 * Middleware to validate request body
 */
export const validateBody = (schema: Joi.ObjectSchema) =>
  validate(schema, "body");

/**
 * Middleware to validate query parameters
 */
export const validateQuery = (schema: Joi.ObjectSchema) =>
  validate(schema, "query");

/**
 * Middleware to validate route parameters
 */
export const validateParams = (schema: Joi.ObjectSchema) =>
  validate(schema, "params");

/**
 * Common validation schemas
 */

// MongoDB ObjectId validation
export const objectIdSchema = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .message("Invalid ObjectId format");

// Pagination validation
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().valid(
    "createdAt",
    "-createdAt",
    "updatedAt",
    "-updatedAt"
  ),
  search: Joi.string().trim().max(100).allow(""),
});

// Common parameter validation
export const idParamSchema = Joi.object({
  id: objectIdSchema.required(),
});

export const userIdParamSchema = Joi.object({
  userId: objectIdSchema.required(),
});

export const problemIdParamSchema = Joi.object({
  problemId: objectIdSchema.required(),
});

export const contestIdParamSchema = Joi.object({
  contestId: objectIdSchema.required(),
});

/**
 * File upload validation
 */
export const validateFileUpload = (options: {
  maxSize?: number; // in bytes
  allowedMimeTypes?: string[];
  required?: boolean;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const file = (req as any).file;
    const files = (req as any).files;

    if (options.required && !file && (!files || files.length === 0)) {
      res.status(400).json({
        success: false,
        message: "File is required",
      });
      return;
    }

    if (!file && (!files || files.length === 0)) {
      next();
      return;
    }

    const filesToCheck = file ? [file] : files;

    for (const fileToCheck of filesToCheck) {
      // Check file size
      if (options.maxSize && fileToCheck.size > options.maxSize) {
        res.status(400).json({
          success: false,
          message: `File size exceeds limit of ${options.maxSize} bytes`,
        });
        return;
      }

      // Check MIME type
      if (
        options.allowedMimeTypes &&
        !options.allowedMimeTypes.includes(fileToCheck.mimetype)
      ) {
        res.status(400).json({
          success: false,
          message: `File type ${fileToCheck.mimetype} is not allowed`,
        });
        return;
      }
    }

    next();
  };
};

/**
 * Custom validation functions
 */

// Validate email format
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate username format
export const isValidUsername = (username: string): boolean => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
};

// Validate password strength
export const isValidPassword = (password: string): boolean => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Validate URL format
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Sanitization functions
 */

// Sanitize string input
export const sanitizeString = (str: string): string => {
  return str.trim().replace(/[<>]/g, "");
};

// Sanitize HTML content
export const sanitizeHtml = (html: string): string => {
  // Basic HTML sanitization - in production, use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/javascript:/gi, "");
};

/**
 * Advanced validation middleware
 */

// Validate array of ObjectIds
export const validateObjectIdArray = (field: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const value = req.body[field];

    if (!value) {
      next();
      return;
    }

    if (!Array.isArray(value)) {
      res.status(400).json({
        success: false,
        message: `${field} must be an array`,
      });
      return;
    }

    const objectIdRegex = /^[0-9a-fA-F]{24}$/;
    const invalidIds = value.filter((id) => !objectIdRegex.test(id));

    if (invalidIds.length > 0) {
      res.status(400).json({
        success: false,
        message: `Invalid ObjectId format in ${field}`,
        invalidIds,
      });
      return;
    }

    next();
  };
};

// Validate unique array values
export const validateUniqueArray = (field: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const value = req.body[field];

    if (!value || !Array.isArray(value)) {
      next();
      return;
    }

    const uniqueValues = [...new Set(value)];
    if (uniqueValues.length !== value.length) {
      res.status(400).json({
        success: false,
        message: `${field} contains duplicate values`,
      });
      return;
    }

    next();
  };
};

// Validate date range
export const validateDateRange = (
  startDateField: string,
  endDateField: string
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startDate = new Date(req.body[startDateField]);
    const endDate = new Date(req.body[endDateField]);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      res.status(400).json({
        success: false,
        message: "Invalid date format",
      });
      return;
    }

    if (startDate >= endDate) {
      res.status(400).json({
        success: false,
        message: `${startDateField} must be before ${endDateField}`,
      });
      return;
    }

    next();
  };
};

/**
 * Conditional validation middleware
 */
export const conditionalValidation = (
  condition: (req: Request) => boolean,
  schema: Joi.ObjectSchema,
  source: "body" | "query" | "params" = "body"
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (condition(req)) {
      validate(schema, source)(req, res, next);
    } else {
      next();
    }
  };
};
