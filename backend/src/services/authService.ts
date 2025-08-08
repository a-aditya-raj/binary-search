import { UserModel, IUser } from "../models/User";
import { JWTUtils } from "../utils/jwt";
import { logger, logSecurityEvent } from "../utils/logger";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  PasswordResetRequest,
  PasswordResetConfirm,
} from "../types/auth";

export class AuthService {
  /**
   * Register a new user
   */
  public static async register(
    userData: RegisterRequest
  ): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await UserModel.findOne({
        $or: [{ email: userData.email }, { username: userData.username }],
      });

      if (existingUser) {
        if (existingUser.email === userData.email) {
          throw new Error("Email already registered");
        }
        if (existingUser.username === userData.username) {
          throw new Error("Username already taken");
        }
      }

      // Create new user
      const user = new UserModel({
        username: userData.username,
        email: userData.email,
        passwordHash: userData.password, // Will be hashed by pre-save middleware
        profile: {
          firstName: userData.firstName,
          lastName: userData.lastName,
        },
      });

      await user.save();

      // Generate JWT token
      const token = JWTUtils.generateToken({
        userId: user._id.toString(),
        email: user.email,
        username: user.username,
      });

      // Log security event
      logSecurityEvent("USER_REGISTERED", user._id.toString(), undefined, {
        username: user.username,
        email: user.email,
      });

      // Return auth response (password hash is excluded by toJSON transform)
      return {
        token,
        user: user.toJSON() as any,
        expiresIn: "7d",
      };
    } catch (error: any) {
      logger.error("Registration failed:", error);
      throw error;
    }
  }

  /**
   * Login user
   */
  public static async login(
    loginData: LoginRequest,
    ip?: string
  ): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await UserModel.findOne({ email: loginData.email });

      if (!user) {
        logSecurityEvent("LOGIN_FAILED", undefined, ip, {
          email: loginData.email,
          reason: "user_not_found",
        });
        throw new Error("Invalid email or password");
      }

      if (!user.isActive) {
        logSecurityEvent("LOGIN_FAILED", user._id.toString(), ip, {
          reason: "account_inactive",
        });
        throw new Error("Account is inactive");
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(loginData.password);

      if (!isPasswordValid) {
        logSecurityEvent("LOGIN_FAILED", user._id.toString(), ip, {
          reason: "invalid_password",
        });
        throw new Error("Invalid email or password");
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate JWT token
      const token = JWTUtils.generateToken({
        userId: user._id.toString(),
        email: user.email,
        username: user.username,
      });

      // Log successful login
      logSecurityEvent("LOGIN_SUCCESS", user._id.toString(), ip);

      return {
        token,
        user: user.toJSON() as any,
        expiresIn: "7d",
      };
    } catch (error: any) {
      logger.error("Login failed:", error);
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  public static async getUserById(userId: string): Promise<IUser | null> {
    try {
      return await UserModel.findById(userId);
    } catch (error: any) {
      logger.error("Get user by ID failed:", error);
      throw new Error("User not found");
    }
  }

  /**
   * Update user profile
   */
  public static async updateProfile(
    userId: string,
    updateData: Partial<IUser["profile"]>
  ): Promise<IUser> {
    try {
      const user = await UserModel.findById(userId);

      if (!user) {
        throw new Error("User not found");
      }

      // Update profile fields
      if (updateData.firstName) user.profile.firstName = updateData.firstName;
      if (updateData.lastName) user.profile.lastName = updateData.lastName;
      if (updateData.bio !== undefined) user.profile.bio = updateData.bio;
      if (updateData.githubUrl !== undefined)
        user.profile.githubUrl = updateData.githubUrl;
      if (updateData.linkedinUrl !== undefined)
        user.profile.linkedinUrl = updateData.linkedinUrl;
      if (updateData.avatar !== undefined)
        user.profile.avatar = updateData.avatar;

      await user.save();

      logger.info("User profile updated", { userId });

      return user;
    } catch (error: any) {
      logger.error("Update profile failed:", error);
      throw error;
    }
  }

  /**
   * Change user password
   */
  public static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    try {
      const user = await UserModel.findById(userId);

      if (!user) {
        throw new Error("User not found");
      }

      // Verify current password
      const isCurrentPasswordValid = await user.comparePassword(
        currentPassword
      );

      if (!isCurrentPasswordValid) {
        logSecurityEvent("PASSWORD_CHANGE_FAILED", userId, undefined, {
          reason: "invalid_current_password",
        });
        throw new Error("Current password is incorrect");
      }

      // Update password
      user.passwordHash = newPassword; // Will be hashed by pre-save middleware
      await user.save();

      logSecurityEvent("PASSWORD_CHANGED", userId);

      logger.info("Password changed successfully", { userId });
    } catch (error: any) {
      logger.error("Change password failed:", error);
      throw error;
    }
  }

  /**
   * Request password reset
   */
  public static async requestPasswordReset(
    resetData: PasswordResetRequest
  ): Promise<void> {
    try {
      const user = await UserModel.findOne({ email: resetData.email });

      if (!user) {
        // Don't reveal if email exists
        logger.warn("Password reset requested for non-existent email", {
          email: resetData.email,
        });
        return;
      }

      // Generate reset token
      const resetToken = JWTUtils.generatePasswordResetToken(
        user._id.toString(),
        user.email
      );

      // Store reset token
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = new Date(Date.now() + 3600000); // 1 hour
      await user.save();

      logSecurityEvent(
        "PASSWORD_RESET_REQUESTED",
        user._id.toString(),
        undefined,
        { email: user.email }
      );

      // TODO: Send email with reset token
      logger.info("Password reset token generated", {
        userId: user._id.toString(),
        email: user.email,
      });
    } catch (error: any) {
      logger.error("Password reset request failed:", error);
      throw error;
    }
  }

  /**
   * Confirm password reset
   */
  public static async confirmPasswordReset(
    resetData: PasswordResetConfirm
  ): Promise<void> {
    try {
      // Verify reset token
      const { userId, email } = JWTUtils.verifyPasswordResetToken(
        resetData.token
      );

      // Find user and verify token
      const user = await UserModel.findOne({
        _id: userId,
        email,
        passwordResetToken: resetData.token,
        passwordResetExpires: { $gt: new Date() },
      });

      if (!user) {
        logSecurityEvent("PASSWORD_RESET_FAILED", userId, undefined, {
          reason: "invalid_or_expired_token",
        });
        throw new Error("Invalid or expired reset token");
      }

      // Update password
      user.passwordHash = resetData.newPassword; // Will be hashed by pre-save middleware
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      logSecurityEvent("PASSWORD_RESET_COMPLETED", userId);

      logger.info("Password reset completed", { userId });
    } catch (error: any) {
      logger.error("Password reset confirmation failed:", error);
      throw error;
    }
  }

  /**
   * Verify JWT token and get user
   */
  public static async verifyTokenAndGetUser(token: string): Promise<IUser> {
    try {
      const payload = JWTUtils.verifyToken(token);

      const user = await UserModel.findById(payload.userId);

      if (!user || !user.isActive) {
        throw new Error("Invalid token or inactive user");
      }

      return user;
    } catch (error: any) {
      logger.error("Token verification failed:", error);
      throw error;
    }
  }

  /**
   * Refresh JWT token
   */
  public static async refreshToken(
    refreshToken: string
  ): Promise<{ token: string; expiresIn: string }> {
    try {
      const { userId } = JWTUtils.verifyRefreshToken(refreshToken);

      const user = await UserModel.findById(userId);

      if (!user || !user.isActive) {
        throw new Error("Invalid refresh token or inactive user");
      }

      // Generate new access token
      const token = JWTUtils.generateToken({
        userId: user._id.toString(),
        email: user.email,
        username: user.username,
      });

      return {
        token,
        expiresIn: "7d",
      };
    } catch (error: any) {
      logger.error("Token refresh failed:", error);
      throw error;
    }
  }

  /**
   * Deactivate user account
   */
  public static async deactivateAccount(userId: string): Promise<void> {
    try {
      const user = await UserModel.findById(userId);

      if (!user) {
        throw new Error("User not found");
      }

      user.isActive = false;
      await user.save();

      logSecurityEvent("ACCOUNT_DEACTIVATED", userId);

      logger.info("Account deactivated", { userId });
    } catch (error: any) {
      logger.error("Account deactivation failed:", error);
      throw error;
    }
  }

  /**
   * Get user statistics
   */
  public static async getUserStats(userId: string): Promise<IUser["stats"]> {
    try {
      const user = await UserModel.findById(userId);

      if (!user) {
        throw new Error("User not found");
      }

      return user.stats;
    } catch (error: any) {
      logger.error("Get user stats failed:", error);
      throw error;
    }
  }
}
