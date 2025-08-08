import dotenv from "dotenv";
import path from "path";

// Load environment variables
dotenv.config({ path: path.join(__dirname, "../../.env") });

interface Config {
  env: string;
  port: number;
  database: {
    url: string;
  };
  redis: {
    url: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  codeExecution: {
    dockerHost: string;
    timeout: number;
    memoryLimit: number;
  };
  websocket: {
    port: number;
    corsOrigin: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  logging: {
    level: string;
  };
}

const getEnvVar = (name: string, defaultValue?: string): string => {
  const value = process.env[name];
  if (!value && !defaultValue) {
    throw new Error(`Environment variable ${name} is required`);
  }
  return value || defaultValue!;
};

const getEnvNumber = (name: string, defaultValue?: number): number => {
  const value = process.env[name];
  if (!value && defaultValue === undefined) {
    throw new Error(`Environment variable ${name} is required`);
  }
  return value ? parseInt(value, 10) : defaultValue!;
};

export const config: Config = {
  env: getEnvVar("NODE_ENV", "development"),
  port: getEnvNumber("PORT", 8000),

  database: {
    url: getEnvVar("DATABASE_URL", "mongodb://localhost:27017/bin-srch"),
  },

  redis: {
    url: getEnvVar("REDIS_URL", "redis://localhost:6379"),
  },

  jwt: {
    secret: getEnvVar(
      "JWT_SECRET",
      "your-super-secret-jwt-key-change-this-in-production"
    ),
    expiresIn: getEnvVar("JWT_EXPIRES_IN", "7d"),
  },

  codeExecution: {
    dockerHost: getEnvVar("DOCKER_HOST", "unix:///var/run/docker.sock"),
    timeout: getEnvNumber("EXECUTION_TIMEOUT", 10000),
    memoryLimit: getEnvNumber("MEMORY_LIMIT", 512),
  },

  websocket: {
    port: getEnvNumber("WEBSOCKET_PORT", 3001),
    corsOrigin: getEnvVar("CORS_ORIGIN", "http://localhost:3000"),
  },

  rateLimit: {
    windowMs: getEnvNumber("RATE_LIMIT_WINDOW_MS", 900000), // 15 minutes
    maxRequests: getEnvNumber("RATE_LIMIT_MAX_REQUESTS", 100),
  },

  logging: {
    level: getEnvVar("LOG_LEVEL", "info"),
  },
};

// Validate critical configuration
if (config.env === "production") {
  if (
    config.jwt.secret === "your-super-secret-jwt-key-change-this-in-production"
  ) {
    throw new Error("JWT_SECRET must be changed in production environment");
  }

  if (
    !config.database.url.includes("mongodb://") &&
    !config.database.url.includes("mongodb+srv://")
  ) {
    throw new Error("Invalid DATABASE_URL format");
  }
}

export default config;
