import { Router } from "express";
import { ProblemController } from "../controllers/problemController";
import {
  authenticate,
  optionalAuthenticate,
  requireAdmin,
} from "../middleware/auth";
import {
  validate,
  validateBody,
  validateQuery,
  validateParams,
} from "../middleware/validation";
import { problemValidationSchemas } from "../utils/validators";

const router = Router();

/**
 * Public routes (no authentication required)
 */

// Get all problems with filtering and pagination
router.get(
  "/",
  validateQuery(problemValidationSchemas.getProblems),
  ProblemController.getProblems
);

// Get problem categories
router.get("/categories", ProblemController.getCategories);

// Get problem difficulties
router.get("/difficulties", ProblemController.getDifficulties);

// Get programming languages
router.get("/languages", ProblemController.getLanguages);

// Get single problem (public access for problem statement)
router.get(
  "/:id",
  validateParams(problemValidationSchemas.problemId),
  ProblemController.getProblem
);

/**
 * Authenticated routes
 */

// Get solution template for a problem (requires authentication)
router.get(
  "/:id/template",
  authenticate,
  validateParams(problemValidationSchemas.problemId),
  validateQuery(problemValidationSchemas.getTemplate),
  ProblemController.getSolutionTemplate
);

/**
 * Admin-only routes
 */

// Create new problem (admin only)
router.post(
  "/",
  authenticate,
  requireAdmin,
  validateBody(problemValidationSchemas.createProblem),
  ProblemController.createProblem
);

// Update problem (admin only)
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  validateParams(problemValidationSchemas.problemId),
  validateBody(problemValidationSchemas.updateProblem),
  ProblemController.updateProblem
);

// Delete problem (admin only)
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  validateParams(problemValidationSchemas.problemId),
  ProblemController.deleteProblem
);

export default router;
