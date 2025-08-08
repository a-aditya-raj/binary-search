import Joi from "joi";
import {
  ProblemDifficulty,
  ProblemCategory,
  ProgrammingLanguage,
} from "../types/problem";
import { ContestType } from "../types/contest";

// Common schemas
const objectIdSchema = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .message("Invalid ObjectId format");
const emailSchema = Joi.string().email().lowercase().trim();
const usernameSchema = Joi.string().alphanum().min(3).max(20).trim();
const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  // Require at least one lowercase, one uppercase, one digit, and one non-alphanumeric (special) character
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/)
  .message(
    "Password must be 8-128 chars and include uppercase, lowercase, number, and special character"
  );

// Auth validation schemas
export const registerSchema = Joi.object({
  username: usernameSchema.required(),
  email: emailSchema.required(),
  password: passwordSchema.required(),
  firstName: Joi.string().min(1).max(50).trim().required(),
  lastName: Joi.string().min(1).max(50).trim().required(),
});

export const loginSchema = Joi.object({
  email: emailSchema.required(),
  password: Joi.string().required(),
});

export const passwordResetRequestSchema = Joi.object({
  email: emailSchema.required(),
});

export const passwordResetConfirmSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: passwordSchema.required(),
});

// User validation schemas
export const updateProfileSchema = Joi.object({
  firstName: Joi.string().min(1).max(50).trim(),
  lastName: Joi.string().min(1).max(50).trim(),
  bio: Joi.string().max(500).trim().allow(""),
  githubUrl: Joi.string().uri().allow(""),
  linkedinUrl: Joi.string().uri().allow(""),
});

export const friendRequestSchema = Joi.object({
  username: usernameSchema.required(),
});

// Problem validation schemas
export const createProblemSchema = Joi.object({
  title: Joi.string().min(5).max(200).trim().required(),
  description: Joi.string().min(50).required(),
  difficulty: Joi.string()
    .valid(...Object.values(ProblemDifficulty))
    .required(),
  categories: Joi.array()
    .items(Joi.string().valid(...Object.values(ProblemCategory)))
    .min(1)
    .max(5)
    .required(),
  companies: Joi.array().items(Joi.string().trim()).max(10),
  constraints: Joi.object({
    timeLimit: Joi.number().positive().max(60).required(),
    memoryLimit: Joi.number().positive().max(1024).required(),
    inputSize: Joi.string().max(100),
  }).required(),
  testCases: Joi.array()
    .items(
      Joi.object({
        input: Joi.string().required(),
        expectedOutput: Joi.string().required(),
        isHidden: Joi.boolean().default(false),
        explanation: Joi.string().max(500),
      })
    )
    .min(2)
    .max(20)
    .required(),
  solutionTemplate: Joi.object().pattern(
    Joi.string().valid(...Object.values(ProgrammingLanguage)),
    Joi.string().required()
  ),
  hints: Joi.array().items(Joi.string().max(200)).max(5),
  tags: Joi.array().items(Joi.string().trim()).max(10),
});

export const updateProblemSchema = createProblemSchema.fork(
  [
    "title",
    "description",
    "difficulty",
    "categories",
    "constraints",
    "testCases",
  ],
  (schema) => schema.optional()
);

export const problemFiltersSchema = Joi.object({
  difficulty: Joi.array().items(
    Joi.string().valid(...Object.values(ProblemDifficulty))
  ),
  categories: Joi.array().items(
    Joi.string().valid(...Object.values(ProblemCategory))
  ),
  companies: Joi.array().items(Joi.string().trim()),
  search: Joi.string().trim().max(100),
  solved: Joi.boolean(),
  attempted: Joi.boolean(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

// Code submission validation
export const codeSubmissionSchema = Joi.object({
  problemId: objectIdSchema.required(),
  language: Joi.string()
    .valid(...Object.values(ProgrammingLanguage))
    .required(),
  code: Joi.string().min(1).max(10000).required(),
});

// Contest validation schemas
export const createContestSchema = Joi.object({
  title: Joi.string().min(5).max(100).trim().required(),
  description: Joi.string().max(500).trim(),
  type: Joi.string()
    .valid(...Object.values(ContestType))
    .required(),
  settings: Joi.object({
    duration: Joi.number().integer().min(15).max(180).required(), // 15 min to 3 hours
    problemCount: Joi.number().integer().min(1).max(10).required(),
    allowedLanguages: Joi.array()
      .items(Joi.string().valid(...Object.values(ProgrammingLanguage)))
      .min(1)
      .required(),
    difficultyMix: Joi.object({
      easy: Joi.number().integer().min(0).required(),
      medium: Joi.number().integer().min(0).required(),
      hard: Joi.number().integer().min(0).required(),
    })
      .custom((value, helpers) => {
        const total = value.easy + value.medium + value.hard;
        const problemCount = helpers.state.ancestors[0].problemCount;
        if (total !== problemCount) {
          return helpers.error("custom.difficultyMixSum");
        }
        return value;
      })
      .required(),
    categories: Joi.array()
      .items(Joi.string().valid(...Object.values(ProblemCategory)))
      .max(5),
    isRealTimeSync: Joi.boolean().default(true),
    allowChat: Joi.boolean().default(true),
    showLeaderboard: Joi.boolean().default(true),
    allowLateSubmissions: Joi.boolean().default(false),
  }).required(),
  startTime: Joi.date().min("now").required(),
  problemIds: Joi.array().items(objectIdSchema).max(10),
});

export const joinContestSchema = Joi.object({
  roomCode: Joi.string().length(8).alphanum().uppercase().required(),
});

// Chat validation schemas
export const chatMessageSchema = Joi.object({
  contestId: objectIdSchema.required(),
  message: Joi.string().min(1).max(500).trim().required(),
});

// Common query validation
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().valid(
    "createdAt",
    "-createdAt",
    "title",
    "-title",
    "difficulty",
    "-difficulty"
  ),
  search: Joi.string().trim().max(100),
});

// Validation helper functions
export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors,
      });
    }

    req.body = value;
    next();
  };
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Query validation error",
        errors,
      });
    }

    req.query = value;
    next();
  };
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Parameter validation error",
        errors,
      });
    }

    req.params = value;
    next();
  };
};

// Problem validation schemas
export const problemValidationSchemas = {
  problemId: Joi.object({
    id: objectIdSchema.required(),
  }),

  getProblems: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    difficulty: Joi.string().valid(...Object.values(ProblemDifficulty)),
    category: Joi.string().valid(...Object.values(ProblemCategory)),
    tags: Joi.alternatives().try(Joi.string(), Joi.array().items(Joi.string())),
    search: Joi.string().min(1).max(100).trim(),
  }),

  getTemplate: Joi.object({
    language: Joi.string()
      .valid(...Object.values(ProgrammingLanguage))
      .required(),
  }),

  createProblem: Joi.object({
    title: Joi.string().min(1).max(200).trim().required(),
    description: Joi.string().min(1).max(10000).trim().required(),
    difficulty: Joi.string()
      .valid(...Object.values(ProblemDifficulty))
      .required(),
    category: Joi.string()
      .valid(...Object.values(ProblemCategory))
      .required(),
    tags: Joi.array().items(Joi.string().trim()).min(1).max(10).required(),
    examples: Joi.array()
      .items(
        Joi.object({
          input: Joi.string().required(),
          output: Joi.string().required(),
          explanation: Joi.string().optional(),
        })
      )
      .min(1)
      .max(5)
      .required(),
    constraints: Joi.object({
      timeLimit: Joi.number().integer().min(1).max(30).required(), // seconds
      memoryLimit: Joi.number().integer().min(1).max(512).required(), // MB
      inputSize: Joi.string().max(200).required(),
    }).required(),
    testCases: Joi.array()
      .items(
        Joi.object({
          input: Joi.string().required(),
          expectedOutput: Joi.string().required(),
          isHidden: Joi.boolean().default(true),
          points: Joi.number().integer().min(1).max(100).default(10),
        })
      )
      .min(1)
      .max(20)
      .required(),
    solutionTemplate: Joi.object(
      Object.values(ProgrammingLanguage).reduce((acc, lang) => {
        acc[lang] = Joi.string().max(5000);
        return acc;
      }, {} as Record<string, Joi.StringSchema>)
    ).required(),
    hints: Joi.array().items(Joi.string().max(200)).max(5).default([]),
    isActive: Joi.boolean().default(true),
  }),

  updateProblem: Joi.object({
    title: Joi.string().min(1).max(200).trim(),
    description: Joi.string().min(1).max(10000).trim(),
    difficulty: Joi.string().valid(...Object.values(ProblemDifficulty)),
    category: Joi.string().valid(...Object.values(ProblemCategory)),
    tags: Joi.array().items(Joi.string().trim()).min(1).max(10),
    examples: Joi.array()
      .items(
        Joi.object({
          input: Joi.string().required(),
          output: Joi.string().required(),
          explanation: Joi.string().optional(),
        })
      )
      .min(1)
      .max(5),
    constraints: Joi.object({
      timeLimit: Joi.number().integer().min(1).max(30),
      memoryLimit: Joi.number().integer().min(1).max(512),
      inputSize: Joi.string().max(200),
    }),
    testCases: Joi.array()
      .items(
        Joi.object({
          input: Joi.string().required(),
          expectedOutput: Joi.string().required(),
          isHidden: Joi.boolean().default(true),
          points: Joi.number().integer().min(1).max(100).default(10),
        })
      )
      .min(1)
      .max(20),
    solutionTemplate: Joi.object(
      Object.values(ProgrammingLanguage).reduce((acc, lang) => {
        acc[lang] = Joi.string().max(5000);
        return acc;
      }, {} as Record<string, Joi.StringSchema>)
    ),
    hints: Joi.array().items(Joi.string().max(200)).max(5),
    isActive: Joi.boolean(),
  }).min(1), // At least one field must be provided for update
};
