import winston from "winston";
import { config } from "./config";

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: "YYYY-MM-DD HH:mm:ss",
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
);

// Define console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: "HH:mm:ss",
  }),
  winston.format.printf(({ level, message, timestamp, ...meta }) => {
    let metaStr = "";
    if (Object.keys(meta).length > 0) {
      metaStr = ` ${JSON.stringify(meta)}`;
    }
    return `${timestamp} [${level}]: ${message}${metaStr}`;
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: config.logging.level,
  format: logFormat,
  defaultMeta: { service: "coding-platform-backend" },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: config.env === "production" ? logFormat : consoleFormat,
    }),
  ],
});

// Add file transports for production
if (config.env === "production") {
  logger.add(
    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    })
  );

  logger.add(
    new winston.transports.File({
      filename: "logs/combined.log",
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    })
  );
}

// Create request logger middleware
export const createRequestLogger = () => {
  return (req: any, res: any, next: any) => {
    const start = Date.now();

    res.on("finish", () => {
      const duration = Date.now() - start;
      const logData = {
        method: req.method,
        url: req.url,
        status: res.statusCode,
        duration: `${duration}ms`,
        userAgent: req.get("User-Agent"),
        ip: req.ip || req.connection.remoteAddress,
        userId: req.user?.id,
      };

      if (res.statusCode >= 400) {
        logger.warn("HTTP Request", logData);
      } else {
        logger.info("HTTP Request", logData);
      }
    });

    next();
  };
};

// Error logging helper
export const logError = (error: Error, context?: any) => {
  logger.error("Application Error", {
    message: error.message,
    stack: error.stack,
    context,
  });
};

// Performance logging helper
export const logPerformance = (
  operation: string,
  duration: number,
  metadata?: any
) => {
  logger.info("Performance", {
    operation,
    duration: `${duration}ms`,
    ...metadata,
  });
};

// Database operation logging
export const logDatabaseOperation = (
  operation: string,
  collection: string,
  duration: number
) => {
  logger.debug("Database Operation", {
    operation,
    collection,
    duration: `${duration}ms`,
  });
};

// WebSocket event logging
export const logWebSocketEvent = (
  event: string,
  userId?: string,
  metadata?: any
) => {
  logger.info("WebSocket Event", {
    event,
    userId,
    ...metadata,
  });
};

// Security event logging
export const logSecurityEvent = (
  event: string,
  userId?: string,
  ip?: string,
  metadata?: any
) => {
  logger.warn("Security Event", {
    event,
    userId,
    ip,
    ...metadata,
  });
};

export default logger;
