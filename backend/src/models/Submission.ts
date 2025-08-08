import mongoose, { Schema, Document } from "mongoose";
import {
  SubmissionResult,
  SubmissionStatus,
  TestCaseResult,
  ProgrammingLanguage,
} from "../types/problem";

export interface ISubmission extends Omit<SubmissionResult, "_id">, Document {
  _id: mongoose.Types.ObjectId;
  calculateScore(): number;
  isSuccessful(): boolean;
  getExecutionSummary(): {
    totalTestCases: number;
    passedTestCases: number;
    failedTestCases: number;
    averageExecutionTime: number;
    totalMemoryUsed: number;
  };
}

const TestCaseResultSchema = new Schema<TestCaseResult>(
  {
    testCaseIndex: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      required: true,
      enum: Object.values(SubmissionStatus),
    },
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    actualOutput: { type: String, required: true },
    executionTime: { type: Number, required: true, min: 0 }, // in milliseconds
    memoryUsed: { type: Number, required: true, min: 0 }, // in KB
    errorMessage: { type: String, default: null },
  },
  { _id: false }
);

const SubmissionSchema = new Schema<ISubmission>(
  {
    problemId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    language: {
      type: String,
      required: true,
      enum: Object.values(ProgrammingLanguage),
    },
    code: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 10000,
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(SubmissionStatus),
      default: SubmissionStatus.PENDING,
    },
    testCaseResults: [TestCaseResultSchema],
    executionTime: {
      type: Number,
      default: 0,
      min: 0,
    }, // Total execution time in milliseconds
    memoryUsed: {
      type: Number,
      default: 0,
      min: 0,
    }, // Peak memory usage in KB
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    contestId: {
      type: String,
      default: null,
      index: true,
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    judgedAt: {
      type: Date,
      default: null,
    },
    judgeServerId: {
      type: String,
      default: null,
    },
    compilationOutput: {
      type: String,
      default: null,
    },
    systemError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
SubmissionSchema.index({ userId: 1, problemId: 1 });
SubmissionSchema.index({ contestId: 1, userId: 1 });
SubmissionSchema.index({ submittedAt: -1 });
SubmissionSchema.index({ status: 1 });
SubmissionSchema.index({ language: 1 });
SubmissionSchema.index({ problemId: 1, status: 1 });

// Compound index for leaderboard queries
SubmissionSchema.index({ contestId: 1, status: 1, submittedAt: -1 });

// Pre-save middleware to calculate score and execution summary
SubmissionSchema.pre("save", function (this: ISubmission, next) {
  if (this.isModified("testCaseResults") || this.isModified("status")) {
    this.score = this.calculateScore();

    // Calculate total execution time and memory from test case results
    if (this.testCaseResults && this.testCaseResults.length > 0) {
      this.executionTime = this.testCaseResults.reduce(
        (total, result) => total + result.executionTime,
        0
      );
      this.memoryUsed = Math.max(
        ...this.testCaseResults.map((result) => result.memoryUsed)
      );
    }

    // Set judged time if status changed to a final state
    if (
      this.status !== SubmissionStatus.PENDING &&
      this.status !== SubmissionStatus.RUNNING &&
      !this.judgedAt
    ) {
      this.judgedAt = new Date();
    }
  }

  next();
});

// Instance method to calculate score
SubmissionSchema.methods.calculateScore = function (this: ISubmission): number {
  if (!this.testCaseResults || this.testCaseResults.length === 0) {
    return 0;
  }

  if (
    this.status === SubmissionStatus.COMPILATION_ERROR ||
    this.status === SubmissionStatus.SYSTEM_ERROR
  ) {
    return 0;
  }

  const passedTestCases = this.testCaseResults.filter(
    (result) => result.status === SubmissionStatus.ACCEPTED
  ).length;

  const totalTestCases = this.testCaseResults.length;

  if (totalTestCases === 0) {
    return 0;
  }

  // Full score if all test cases pass, partial score otherwise
  if (passedTestCases === totalTestCases) {
    return 100;
  } else {
    // Partial scoring: (passed / total) * 100, but minimum 0
    return Math.floor((passedTestCases / totalTestCases) * 100);
  }
};

// Instance method to check if submission is successful
SubmissionSchema.methods.isSuccessful = function (this: ISubmission): boolean {
  return this.status === SubmissionStatus.ACCEPTED && this.score === 100;
};

// Instance method to get execution summary
SubmissionSchema.methods.getExecutionSummary = function (this: ISubmission) {
  if (!this.testCaseResults || this.testCaseResults.length === 0) {
    return {
      totalTestCases: 0,
      passedTestCases: 0,
      failedTestCases: 0,
      averageExecutionTime: 0,
      totalMemoryUsed: 0,
    };
  }

  const passedTestCases = this.testCaseResults.filter(
    (result) => result.status === SubmissionStatus.ACCEPTED
  ).length;

  const totalTestCases = this.testCaseResults.length;
  const failedTestCases = totalTestCases - passedTestCases;

  const totalExecutionTime = this.testCaseResults.reduce(
    (total, result) => total + result.executionTime,
    0
  );

  const averageExecutionTime =
    totalTestCases > 0 ? totalExecutionTime / totalTestCases : 0;

  return {
    totalTestCases,
    passedTestCases,
    failedTestCases,
    averageExecutionTime: Math.round(averageExecutionTime),
    totalMemoryUsed: this.memoryUsed,
  };
};

// Static method to find user submissions for a problem
SubmissionSchema.statics.findUserSubmissions = function (
  userId: string,
  problemId: string
) {
  return this.find({ userId, problemId })
    .sort({ submittedAt: -1 })
    .populate("problemId", "title difficulty");
};

// Static method to find contest submissions
SubmissionSchema.statics.findContestSubmissions = function (
  contestId: string,
  userId?: string
) {
  const query: any = { contestId };
  if (userId) {
    query.userId = userId;
  }

  return this.find(query)
    .sort({ submittedAt: -1 })
    .populate("problemId", "title difficulty")
    .populate("userId", "username profile.firstName profile.lastName");
};

// Static method to get user's best submission for a problem
SubmissionSchema.statics.getBestSubmission = function (
  userId: string,
  problemId: string
) {
  return this.findOne({ userId, problemId })
    .sort({ score: -1, submittedAt: 1 }) // Best score first, then earliest if tied
    .populate("problemId", "title difficulty");
};

// Static method to get submission statistics
SubmissionSchema.statics.getSubmissionStats = function (filters: any = {}) {
  const pipeline = [
    { $match: filters },
    {
      $group: {
        _id: null,
        totalSubmissions: { $sum: 1 },
        acceptedSubmissions: {
          $sum: {
            $cond: [{ $eq: ["$status", SubmissionStatus.ACCEPTED] }, 1, 0],
          },
        },
        averageExecutionTime: { $avg: "$executionTime" },
        averageMemoryUsed: { $avg: "$memoryUsed" },
        languageDistribution: {
          $push: "$language",
        },
      },
    },
  ];

  return this.aggregate(pipeline);
};

// Static method to find recent submissions
SubmissionSchema.statics.findRecentSubmissions = function (limit: number = 10) {
  return this.find({})
    .sort({ submittedAt: -1 })
    .limit(limit)
    .populate("problemId", "title difficulty")
    .populate("userId", "username profile.firstName profile.lastName");
};

// Virtual for execution time in seconds
SubmissionSchema.virtual("executionTimeSeconds").get(function (
  this: ISubmission
) {
  return this.executionTime / 1000;
});

// Virtual for memory used in MB
SubmissionSchema.virtual("memoryUsedMB").get(function (this: ISubmission) {
  return this.memoryUsed / 1024;
});

// Virtual for success rate
SubmissionSchema.virtual("successRate").get(function (this: ISubmission) {
  if (!this.testCaseResults || this.testCaseResults.length === 0) {
    return 0;
  }

  const passedTestCases = this.testCaseResults.filter(
    (result) => result.status === SubmissionStatus.ACCEPTED
  ).length;

  return (passedTestCases / this.testCaseResults.length) * 100;
});

export const SubmissionModel = mongoose.model<ISubmission>(
  "Submission",
  SubmissionSchema
);
