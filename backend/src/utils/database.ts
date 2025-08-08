import mongoose from "mongoose";
import { config } from "./config";
import { logger } from "./logger";

class Database {
  private static instance: Database;
  private isConnected: boolean = false;

  private constructor() {}

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) {
      logger.info("Database already connected");
      return;
    }

    try {
      const options = {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4, // Use IPv4, skip trying IPv6
        retryWrites: true,
        w: "majority" as const,
      };

      await mongoose.connect(config.database.url, options);

      this.isConnected = true;
      logger.info("Successfully connected to MongoDB");

      // Handle connection events
      mongoose.connection.on("connected", () => {
        logger.info("Mongoose connected to MongoDB");
      });

      mongoose.connection.on("error", (err) => {
        logger.error("Mongoose connection error:", err);
        this.isConnected = false;
      });

      mongoose.connection.on("disconnected", () => {
        logger.warn("Mongoose disconnected from MongoDB");
        this.isConnected = false;
      });

      // Handle app termination
      process.on("SIGINT", this.gracefulClose);
      process.on("SIGTERM", this.gracefulClose);
    } catch (error) {
      logger.error("Failed to connect to MongoDB:", error);
      this.isConnected = false;
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.connection.close();
      this.isConnected = false;
      logger.info("Disconnected from MongoDB");
    } catch (error) {
      logger.error("Error disconnecting from MongoDB:", error);
      throw error;
    }
  }

  public isDbConnected(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  private gracefulClose = async (): Promise<void> => {
    logger.info("Received termination signal, closing MongoDB connection...");
    await this.disconnect();
    process.exit(0);
  };

  public async healthCheck(): Promise<{ status: string; latency: number }> {
    const start = Date.now();

    try {
      await mongoose.connection.db?.admin().ping();
      const latency = Date.now() - start;

      return {
        status: "healthy",
        latency,
      };
    } catch (error) {
      logger.error("Database health check failed:", error);
      return {
        status: "unhealthy",
        latency: Date.now() - start,
      };
    }
  }

  public getConnectionState(): string {
    const states = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    return (
      states[mongoose.connection.readyState as keyof typeof states] || "unknown"
    );
  }

  public async createIndexes(): Promise<void> {
    try {
      // User indexes
      await mongoose.connection
        .collection("users")
        .createIndex({ email: 1 }, { unique: true });
      await mongoose.connection
        .collection("users")
        .createIndex({ username: 1 }, { unique: true });

      // Problem indexes
      await mongoose.connection
        .collection("problems")
        .createIndex({ slug: 1 }, { unique: true });
      await mongoose.connection
        .collection("problems")
        .createIndex({ difficulty: 1, categories: 1 });
      await mongoose.connection
        .collection("problems")
        .createIndex({ companies: 1 });

      // Contest indexes
      await mongoose.connection
        .collection("contests")
        .createIndex({ roomCode: 1 }, { unique: true });
      await mongoose.connection
        .collection("contests")
        .createIndex({ createdBy: 1 });
      await mongoose.connection
        .collection("contests")
        .createIndex({ status: 1, startTime: 1 });

      // Submission indexes
      await mongoose.connection
        .collection("submissions")
        .createIndex({ userId: 1, problemId: 1 });
      await mongoose.connection
        .collection("submissions")
        .createIndex({ contestId: 1, userId: 1 });
      await mongoose.connection
        .collection("submissions")
        .createIndex({ submittedAt: -1 });

      // Friendship indexes
      await mongoose.connection
        .collection("friendships")
        .createIndex({ userId1: 1, userId2: 1 }, { unique: true });
      await mongoose.connection
        .collection("friendships")
        .createIndex({ userId1: 1, status: 1 });
      await mongoose.connection
        .collection("friendships")
        .createIndex({ userId2: 1, status: 1 });

      logger.info("Database indexes created successfully");
    } catch (error) {
      logger.error("Failed to create database indexes:", error);
      throw error;
    }
  }
}

export const database = Database.getInstance();
