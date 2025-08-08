import { Request, Response } from "express";
import { AuthService } from "../services/authService";
import { logger } from "../utils/logger";

export class AuthController {
  /**
   * Register a new user
   */
  public static async register(req: Request, res: Response): Promise<void> {
    try {
      const authResponse = await AuthService.register(req.body);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: authResponse,
      });
    } catch (error: any) {
      logger.error("Registration controller error:", error);

      const statusCode = error.message.includes("already") ? 409 : 400;

      res.status(statusCode).json({
        success: false,
        message: error.message || "Registration failed",
        error: error.message,
      });
    }
  }

  /**
   * Login user
   */
  public static async login(req: Request, res: Response): Promise<void> {
    try {
      const ip = req.ip || req.connection.remoteAddress || "unknown";
      const authResponse = await AuthService.login(req.body, ip);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: authResponse,
      });
    } catch (error: any) {
      logger.error("Login controller error:", error);

      const statusCode = error.message.includes("Invalid") ? 401 : 400;

      res.status(statusCode).json({
        success: false,
        message: error.message || "Login failed",
        error: error.message,
      });
    }
  }

  /**
   * Get current user profile
   */
  public static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const user = await AuthService.getUserById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          message: "User not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Profile retrieved successfully",
        data: user.toJSON(),
      });
    } catch (error: any) {
      logger.error("Get profile controller error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve profile",
        error: error.message,
      });
    }
  }

  /**
   * Update user profile
   */
  public static async updateProfile(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const updatedUser = await AuthService.updateProfile(userId, req.body);

      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedUser.toJSON(),
      });
    } catch (error: any) {
      logger.error("Update profile controller error:", error);

      res.status(400).json({
        success: false,
        message: error.message || "Failed to update profile",
        error: error.message,
      });
    }
  }

  /**
   * Change user password
   */
  public static async changePassword(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const { currentPassword, newPassword } = req.body;

      await AuthService.changePassword(userId, currentPassword, newPassword);

      res.status(200).json({
        success: true,
        message: "Password changed successfully",
      });
    } catch (error: any) {
      logger.error("Change password controller error:", error);

      const statusCode = error.message.includes("incorrect") ? 401 : 400;

      res.status(statusCode).json({
        success: false,
        message: error.message || "Failed to change password",
        error: error.message,
      });
    }
  }

  /**
   * Request password reset
   */
  public static async requestPasswordReset(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      await AuthService.requestPasswordReset(req.body);

      // Always return success to prevent email enumeration
      res.status(200).json({
        success: true,
        message:
          "If an account with this email exists, a password reset link has been sent",
      });
    } catch (error: any) {
      logger.error("Request password reset controller error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to process password reset request",
        error: error.message,
      });
    }
  }

  /**
   * Confirm password reset
   */
  public static async confirmPasswordReset(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      await AuthService.confirmPasswordReset(req.body);

      res.status(200).json({
        success: true,
        message: "Password reset successful",
      });
    } catch (error: any) {
      logger.error("Confirm password reset controller error:", error);

      const statusCode =
        error.message.includes("Invalid") || error.message.includes("expired")
          ? 401
          : 400;

      res.status(statusCode).json({
        success: false,
        message: error.message || "Failed to reset password",
        error: error.message,
      });
    }
  }

  /**
   * Refresh JWT token
   */
  public static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          message: "Refresh token is required",
        });
        return;
      }

      const tokenData = await AuthService.refreshToken(refreshToken);

      res.status(200).json({
        success: true,
        message: "Token refreshed successfully",
        data: tokenData,
      });
    } catch (error: any) {
      logger.error("Refresh token controller error:", error);

      res.status(401).json({
        success: false,
        message: error.message || "Failed to refresh token",
        error: error.message,
      });
    }
  }

  /**
   * Logout user
   */
  public static async logout(req: Request, res: Response): Promise<void> {
    try {
      // For now, logout is handled client-side by removing the token
      // In a more sophisticated setup, we could maintain a blacklist of tokens

      res.status(200).json({
        success: true,
        message: "Logout successful",
      });
    } catch (error: any) {
      logger.error("Logout controller error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to logout",
        error: error.message,
      });
    }
  }

  /**
   * Deactivate user account
   */
  public static async deactivateAccount(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const userId = (req as any).user.id;
      await AuthService.deactivateAccount(userId);

      res.status(200).json({
        success: true,
        message: "Account deactivated successfully",
      });
    } catch (error: any) {
      logger.error("Deactivate account controller error:", error);

      res.status(400).json({
        success: false,
        message: error.message || "Failed to deactivate account",
        error: error.message,
      });
    }
  }

  /**
   * Get user statistics
   */
  public static async getUserStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const stats = await AuthService.getUserStats(userId);

      res.status(200).json({
        success: true,
        message: "User statistics retrieved successfully",
        data: stats,
      });
    } catch (error: any) {
      logger.error("Get user stats controller error:", error);

      res.status(400).json({
        success: false,
        message: error.message || "Failed to retrieve user statistics",
        error: error.message,
      });
    }
  }

  /**
   * Verify token endpoint (for frontend to check if token is valid)
   */
  public static async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      // If we reach here, token is valid (middleware already verified it)
      const user = (req as any).user;

      res.status(200).json({
        success: true,
        message: "Token is valid",
        data: {
          userId: user.id,
          username: user.username,
          email: user.email,
        },
      });
    } catch (error: any) {
      logger.error("Verify token controller error:", error);

      res.status(401).json({
        success: false,
        message: "Invalid token",
        error: error.message,
      });
    }
  }
}
