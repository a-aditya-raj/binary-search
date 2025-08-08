import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { authenticate, logAuthAttempt } from "../middleware/auth";
import { validateBody, validateParams } from "../middleware/validation";
import {
  authRateLimiter,
  passwordResetRateLimiter,
} from "../middleware/rateLimiter";
import { asyncHandler } from "../middleware/errorHandler";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  passwordResetRequestSchema,
  passwordResetConfirmSchema,
} from "../utils/validators";
import Joi from "joi";

const router = Router();

// Password change validation schema
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .message(
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    )
    .required(),
});

// Refresh token validation schema
const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  "/register",
  authRateLimiter,
  logAuthAttempt,
  validateBody(registerSchema),
  asyncHandler(AuthController.register)
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  "/login",
  authRateLimiter,
  logAuthAttempt,
  validateBody(loginSchema),
  asyncHandler(AuthController.login)
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post("/logout", authenticate, asyncHandler(AuthController.logout));

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get("/profile", authenticate, asyncHandler(AuthController.getProfile));

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  "/profile",
  authenticate,
  validateBody(updateProfileSchema),
  asyncHandler(AuthController.updateProfile)
);

/**
 * @route   PUT /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.put(
  "/change-password",
  authenticate,
  validateBody(changePasswordSchema),
  asyncHandler(AuthController.changePassword)
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post(
  "/forgot-password",
  passwordResetRateLimiter,
  validateBody(passwordResetRequestSchema),
  asyncHandler(AuthController.requestPasswordReset)
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Confirm password reset
 * @access  Public
 */
router.post(
  "/reset-password",
  passwordResetRateLimiter,
  validateBody(passwordResetConfirmSchema),
  asyncHandler(AuthController.confirmPasswordReset)
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh JWT token
 * @access  Public
 */
router.post(
  "/refresh-token",
  validateBody(refreshTokenSchema),
  asyncHandler(AuthController.refreshToken)
);

/**
 * @route   GET /api/auth/verify-token
 * @desc    Verify JWT token
 * @access  Private
 */
router.get(
  "/verify-token",
  authenticate,
  asyncHandler(AuthController.verifyToken)
);

/**
 * @route   DELETE /api/auth/deactivate
 * @desc    Deactivate user account
 * @access  Private
 */
router.delete(
  "/deactivate",
  authenticate,
  asyncHandler(AuthController.deactivateAccount)
);

/**
 * @route   GET /api/auth/stats
 * @desc    Get user statistics
 * @access  Private
 */
router.get("/stats", authenticate, asyncHandler(AuthController.getUserStats));

export default router;
