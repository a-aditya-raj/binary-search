import mongoose, { Schema, Document } from "mongoose";
import {
  Problem,
  ProblemDifficulty,
  ProblemCategory,
  ProgrammingLanguage,
  TestCase,
  ProblemConstraints,
  ProblemStats,
} from "../types/problem";

export interface IProblem extends Omit<Problem, "_id">, Document {
  _id: mongoose.Types.ObjectId;
  updateStats(newSubmission: { isSuccessful: boolean }): Promise<void>;
  addRating(rating: number): Promise<void>;
  generateSlug(): string;
}

const TestCaseSchema = new Schema<TestCase>(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    isHidden: { type: Boolean, default: false },
    explanation: { type: String, default: null },
  },
  { _id: false }
);

const ProblemConstraintsSchema = new Schema<ProblemConstraints>(
  {
    timeLimit: { type: Number, required: true, min: 1, max: 60 }, // seconds
    memoryLimit: { type: Number, required: true, min: 1, max: 1024 }, // MB
    inputSize: { type: String, default: null },
  },
  { _id: false }
);

const ProblemStatsSchema = new Schema<ProblemStats>(
  {
    totalSubmissions: { type: Number, default: 0, min: 0 },
    successfulSubmissions: { type: Number, default: 0, min: 0 },
    acceptanceRate: { type: Number, default: 0, min: 0, max: 100 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ProblemSchema = new Schema<IProblem>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 200,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9-]+$/,
    },
    description: {
      type: String,
      required: true,
      minlength: 50,
    },
    difficulty: {
      type: String,
      required: true,
      enum: Object.values(ProblemDifficulty),
    },
    categories: [
      {
        type: String,
        required: true,
        enum: Object.values(ProblemCategory),
      },
    ],
    companies: [
      {
        type: String,
        trim: true,
      },
    ],
    constraints: {
      type: ProblemConstraintsSchema,
      required: true,
    },
    testCases: [TestCaseSchema],
    solutionTemplate: {
      type: Schema.Types.Mixed,
      default: {},
    },
    hints: [
      {
        type: String,
        maxlength: 200,
      },
    ],
    editorial: {
      type: String,
      default: null,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: String,
      required: true,
    },
    stats: {
      type: ProblemStatsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        // Convert solutionTemplate Map to Object for JSON serialization
        if (ret.solutionTemplate instanceof Map) {
          ret.solutionTemplate = Object.fromEntries(ret.solutionTemplate);
        }
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

// Indexes
ProblemSchema.index({ slug: 1 }, { unique: true });
ProblemSchema.index({ difficulty: 1, categories: 1 });
ProblemSchema.index({ companies: 1 });
ProblemSchema.index({ tags: 1 });
ProblemSchema.index({ isActive: 1, createdAt: -1 });
ProblemSchema.index({ "stats.acceptanceRate": -1 });
ProblemSchema.index({ "stats.averageRating": -1 });

// Text index for search
ProblemSchema.index({
  title: "text",
  description: "text",
  tags: "text",
  companies: "text",
});

// Pre-save middleware to generate slug
ProblemSchema.pre("save", function (this: IProblem, next) {
  if (this.isNew || this.isModified("title")) {
    this.slug = this.generateSlug();
  }
  next();
});

// Pre-save middleware to validate solution templates
ProblemSchema.pre("save", function (this: IProblem, next) {
  // Ensure at least one solution template exists
  if (
    !this.solutionTemplate ||
    Object.keys(this.solutionTemplate).length === 0
  ) {
    const defaultTemplates = new Map<string, string>([
      [
        ProgrammingLanguage.PYTHON,
        "# Write your solution here\ndef solution():\n    pass",
      ],
      [
        ProgrammingLanguage.JAVASCRIPT,
        "// Write your solution here\nfunction solution() {\n    // Your code\n}",
      ],
      [
        ProgrammingLanguage.JAVA,
        "public class Solution {\n    public void solution() {\n        // Your code\n    }\n}",
      ],
    ]);

    this.solutionTemplate = Object.fromEntries(defaultTemplates) as any;
  }
  next();
});

// Instance method to generate slug
ProblemSchema.methods.generateSlug = function (this: IProblem): string {
  let baseSlug = this.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single
    .trim();

  // Add random suffix to ensure uniqueness
  const timestamp = Date.now().toString(36);
  return `${baseSlug}-${timestamp}`;
};

// Instance method to update problem stats
ProblemSchema.methods.updateStats = async function (
  this: IProblem,
  newSubmission: { isSuccessful: boolean }
): Promise<void> {
  this.stats.totalSubmissions += 1;

  if (newSubmission.isSuccessful) {
    this.stats.successfulSubmissions += 1;
  }

  // Calculate acceptance rate
  this.stats.acceptanceRate =
    this.stats.totalSubmissions > 0
      ? (this.stats.successfulSubmissions / this.stats.totalSubmissions) * 100
      : 0;

  await this.save();
};

// Instance method to add rating
ProblemSchema.methods.addRating = async function (
  this: IProblem,
  rating: number
): Promise<void> {
  const totalRating = this.stats.averageRating * this.stats.ratingCount;
  this.stats.ratingCount += 1;
  this.stats.averageRating = (totalRating + rating) / this.stats.ratingCount;

  await this.save();
};

// Static method to find by difficulty
ProblemSchema.statics.findByDifficulty = function (
  difficulty: ProblemDifficulty
) {
  return this.find({ difficulty, isActive: true }).sort({ createdAt: -1 });
};

// Static method to find by category
ProblemSchema.statics.findByCategory = function (category: ProblemCategory) {
  return this.find({ categories: category, isActive: true }).sort({
    createdAt: -1,
  });
};

// Static method to find by company
ProblemSchema.statics.findByCompany = function (company: string) {
  return this.find({ companies: company, isActive: true }).sort({
    createdAt: -1,
  });
};

// Static method to search problems
ProblemSchema.statics.searchProblems = function (
  query: string,
  filters: any = {},
  page: number = 1,
  limit: number = 20
) {
  const searchQuery: any = {
    isActive: true,
    $text: { $search: query },
  };

  // Apply filters
  if (filters.difficulty && filters.difficulty.length > 0) {
    searchQuery.difficulty = { $in: filters.difficulty };
  }

  if (filters.categories && filters.categories.length > 0) {
    searchQuery.categories = { $in: filters.categories };
  }

  if (filters.companies && filters.companies.length > 0) {
    searchQuery.companies = { $in: filters.companies };
  }

  const skip = (page - 1) * limit;

  return this.find(searchQuery)
    .sort({ score: { $meta: "textScore" }, createdAt: -1 })
    .skip(skip)
    .limit(limit);
};

// Static method to get random problems
ProblemSchema.statics.getRandomProblems = function (
  count: number,
  filters: any = {}
) {
  const matchQuery: any = { isActive: true };

  if (filters.difficulty && filters.difficulty.length > 0) {
    matchQuery.difficulty = { $in: filters.difficulty };
  }

  if (filters.categories && filters.categories.length > 0) {
    matchQuery.categories = { $in: filters.categories };
  }

  return this.aggregate([{ $match: matchQuery }, { $sample: { size: count } }]);
};

// Virtual for public test cases (non-hidden)
ProblemSchema.virtual("publicTestCases").get(function (this: IProblem) {
  return this.testCases.filter((testCase) => !testCase.isHidden);
});

// Virtual for hidden test cases count
ProblemSchema.virtual("hiddenTestCasesCount").get(function (this: IProblem) {
  return this.testCases.filter((testCase) => testCase.isHidden).length;
});

export const ProblemModel = mongoose.model<IProblem>("Problem", ProblemSchema);
