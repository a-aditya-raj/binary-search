import { Request, Response } from "express";
import { ProblemModel } from "../models/Problem";
import { logger } from "../utils/logger";
import {
  ProblemDifficulty,
  ProblemCategory,
  ProgrammingLanguage,
} from "../types/problem";

export class ProblemController {
  /**
   * Get all problems with pagination and filtering
   */
  public static async getProblems(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      // Build filter object
      const filter: any = { isActive: true };

      if (req.query.difficulty) {
        filter.difficulty = req.query.difficulty;
      }

      if (req.query.category) {
        filter.category = req.query.category;
      }

      if (req.query.tags) {
        const tags = Array.isArray(req.query.tags)
          ? req.query.tags
          : [req.query.tags];
        filter.tags = { $in: tags };
      }

      if (req.query.search) {
        filter.$or = [
          { title: { $regex: req.query.search, $options: "i" } },
          { description: { $regex: req.query.search, $options: "i" } },
          { tags: { $in: [new RegExp(req.query.search as string, "i")] } },
        ];
      }

      // Execute queries
      const [problems, totalCount] = await Promise.all([
        ProblemModel.find(filter)
          .select("-testCases -solutionTemplate") // Exclude sensitive data
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        ProblemModel.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(totalCount / limit);

      res.status(200).json({
        success: true,
        data: {
          problems,
          pagination: {
            page,
            limit,
            totalCount,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        },
      });

      logger.info("Problems retrieved successfully", {
        userId: req.user?.userId,
        count: problems.length,
        filters: filter,
      });
    } catch (error: any) {
      logger.error("Failed to get problems:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve problems",
        error: error.message,
      });
    }
  }

  /**
   * Get a single problem by ID
   */
  public static async getProblem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const problem = await ProblemModel.findById(id)
        .select("-testCases") // Hide test cases from regular users
        .lean();

      if (!problem) {
        res.status(404).json({
          success: false,
          message: "Problem not found",
        });
        return;
      }

      if (!problem.isActive) {
        res.status(404).json({
          success: false,
          message: "Problem not available",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: problem,
      });

      logger.info("Problem retrieved successfully", {
        userId: req.user?.userId,
        problemId: id,
      });
    } catch (error: any) {
      logger.error("Failed to get problem:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve problem",
        error: error.message,
      });
    }
  }

  /**
   * Create a new problem (Admin only)
   */
  public static async createProblem(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const problemData = {
        ...req.body,
        createdBy: req.user?.userId,
      };

      const problem = new ProblemModel(problemData);
      await problem.save();

      res.status(201).json({
        success: true,
        message: "Problem created successfully",
        data: problem,
      });

      logger.info("Problem created successfully", {
        userId: req.user?.userId,
        problemId: problem._id,
        title: problem.title,
      });
    } catch (error: any) {
      logger.error("Failed to create problem:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create problem",
        error: error.message,
      });
    }
  }

  /**
   * Update a problem (Admin only)
   */
  public static async updateProblem(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;

      const problem = await ProblemModel.findByIdAndUpdate(
        id,
        { ...req.body, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!problem) {
        res.status(404).json({
          success: false,
          message: "Problem not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Problem updated successfully",
        data: problem,
      });

      logger.info("Problem updated successfully", {
        userId: req.user?.userId,
        problemId: id,
      });
    } catch (error: any) {
      logger.error("Failed to update problem:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update problem",
        error: error.message,
      });
    }
  }

  /**
   * Delete a problem (Admin only)
   */
  public static async deleteProblem(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;

      // Soft delete by setting isActive to false
      const problem = await ProblemModel.findByIdAndUpdate(
        id,
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );

      if (!problem) {
        res.status(404).json({
          success: false,
          message: "Problem not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Problem deleted successfully",
      });

      logger.info("Problem deleted successfully", {
        userId: req.user?.userId,
        problemId: id,
      });
    } catch (error: any) {
      logger.error("Failed to delete problem:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete problem",
        error: error.message,
      });
    }
  }

  /**
   * Get problem categories
   */
  public static async getCategories(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const categories = Object.values(ProblemCategory).map((category) => ({
        value: category,
        label: category
          .replace(/_/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()),
      }));

      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error: any) {
      logger.error("Failed to get categories:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve categories",
        error: error.message,
      });
    }
  }

  /**
   * Get problem difficulties
   */
  public static async getDifficulties(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const difficulties = Object.values(ProblemDifficulty).map(
        (difficulty) => ({
          value: difficulty,
          label: difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
        })
      );

      res.status(200).json({
        success: true,
        data: difficulties,
      });
    } catch (error: any) {
      logger.error("Failed to get difficulties:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve difficulties",
        error: error.message,
      });
    }
  }

  /**
   * Get programming languages
   */
  public static async getLanguages(req: Request, res: Response): Promise<void> {
    try {
      const languages = Object.values(ProgrammingLanguage).map((language) => ({
        value: language,
        label: language.charAt(0).toUpperCase() + language.slice(1),
      }));

      res.status(200).json({
        success: true,
        data: languages,
      });
    } catch (error: any) {
      logger.error("Failed to get languages:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve languages",
        error: error.message,
      });
    }
  }

  /**
   * Get solution template for a problem (authenticated users only)
   */
  public static async getSolutionTemplate(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { language } = req.query;

      if (!language) {
        res.status(400).json({
          success: false,
          message: "Language parameter is required",
        });
        return;
      }

      const problem = await ProblemModel.findById(id)
        .select("solutionTemplate")
        .lean();

      if (!problem) {
        res.status(404).json({
          success: false,
          message: "Problem not found",
        });
        return;
      }

      const template =
        problem.solutionTemplate[language as ProgrammingLanguage];

      if (!template) {
        res.status(404).json({
          success: false,
          message: `Solution template not available for ${language}`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          language,
          template,
        },
      });

      logger.info("Solution template retrieved", {
        userId: req.user?.userId,
        problemId: id,
        language,
      });
    } catch (error: any) {
      logger.error("Failed to get solution template:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve solution template",
        error: error.message,
      });
    }
  }
}
