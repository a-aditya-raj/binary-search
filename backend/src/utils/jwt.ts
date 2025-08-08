import jwt from "jsonwebtoken";
import { config } from "./config";
import { JWTPayload } from "../types/auth";
import { logger } from "./logger";

export class JWTUtils {
  private static readonly secret = config.jwt.secret;
  private static readonly expiresIn = config.jwt.expiresIn;

  /**
   * Generate JWT token for user
   */
  public static generateToken(
    payload: Omit<JWTPayload, "iat" | "exp">
  ): string {
    try {
      return jwt.sign(payload, this.secret, {
        expiresIn: this.expiresIn,
        issuer: "coding-platform",
        audience: "coding-platform-users",
      } as jwt.SignOptions);
    } catch (error) {
      logger.error("Failed to generate JWT token:", error);
      throw new Error("Token generation failed");
    }
  }

  /**
   * Verify and decode JWT token
   */
  public static verifyToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: "coding-platform",
        audience: "coding-platform-users",
      }) as JWTPayload;

      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error("Token expired");
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error("Invalid token");
      } else {
        logger.error("JWT verification failed:", error);
        throw new Error("Token verification failed");
      }
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  public static decodeToken(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch (error) {
      logger.error("Failed to decode JWT token:", error);
      return null;
    }
  }

  /**
   * Check if token is expired
   */
  public static isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) {
        return true;
      }

      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  /**
   * Get token expiration date
   */
  public static getTokenExpiration(token: string): Date | null {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) {
        return null;
      }

      return new Date(decoded.exp * 1000);
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate refresh token
   */
  public static generateRefreshToken(userId: string): string {
    try {
      return jwt.sign({ userId, type: "refresh" }, this.secret, {
        expiresIn: "30d",
        issuer: "coding-platform",
        audience: "coding-platform-refresh",
      });
    } catch (error) {
      logger.error("Failed to generate refresh token:", error);
      throw new Error("Refresh token generation failed");
    }
  }

  /**
   * Verify refresh token
   */
  public static verifyRefreshToken(token: string): { userId: string } {
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: "coding-platform",
        audience: "coding-platform-refresh",
      }) as any;

      if (decoded.type !== "refresh") {
        throw new Error("Invalid token type");
      }

      return { userId: decoded.userId };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error("Refresh token expired");
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error("Invalid refresh token");
      } else {
        logger.error("Refresh token verification failed:", error);
        throw new Error("Refresh token verification failed");
      }
    }
  }

  /**
   * Generate password reset token
   */
  public static generatePasswordResetToken(
    userId: string,
    email: string
  ): string {
    try {
      return jwt.sign({ userId, email, type: "password-reset" }, this.secret, {
        expiresIn: "1h",
        issuer: "coding-platform",
        audience: "coding-platform-reset",
      });
    } catch (error) {
      logger.error("Failed to generate password reset token:", error);
      throw new Error("Password reset token generation failed");
    }
  }

  /**
   * Verify password reset token
   */
  public static verifyPasswordResetToken(token: string): {
    userId: string;
    email: string;
  } {
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: "coding-platform",
        audience: "coding-platform-reset",
      }) as any;

      if (decoded.type !== "password-reset") {
        throw new Error("Invalid token type");
      }

      return { userId: decoded.userId, email: decoded.email };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error("Password reset token expired");
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error("Invalid password reset token");
      } else {
        logger.error("Password reset token verification failed:", error);
        throw new Error("Password reset token verification failed");
      }
    }
  }
}
