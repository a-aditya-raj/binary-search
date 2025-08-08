export enum ProblemDifficulty {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard",
}

export enum ProblemCategory {
  ARRAYS = "arrays",
  TREES = "trees",
  DYNAMIC_PROGRAMMING = "dynamic_programming",
  GRAPHS = "graphs",
  STRINGS = "strings",
  HASH_TABLES = "hash_tables",
  STACKS_QUEUES = "stacks_queues",
  LINKED_LISTS = "linked_lists",
  BINARY_SEARCH = "binary_search",
  SORTING = "sorting",
  RECURSION = "recursion",
  GREEDY = "greedy",
  BACKTRACKING = "backtracking",
  MATH = "math",
  BIT_MANIPULATION = "bit_manipulation",
  STACK = "stack",
  QUEUE = "queue",
  HEAP = "heap",
  BINARY_TREE = "binary_tree",
  BINARY_SEARCH_TREE = "binary_search_tree",
  AVL_TREE = "avl_tree",
  RED_BLACK_TREE = "red_black_tree",
}

export enum ProgrammingLanguage {
  PYTHON = "python",
  JAVASCRIPT = "javascript",
  TYPESCRIPT = "typescript",
  JAVA = "java",
  CPP = "cpp",
  C = "c",
  GO = "go",
  RUST = "rust",
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  explanation?: string;
}

export interface ProblemConstraints {
  timeLimit: number; // in seconds
  memoryLimit: number; // in MB
  inputSize?: string;
}

export interface Problem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: ProblemDifficulty;
  categories: ProblemCategory[];
  companies: string[]; // Company tags like "Google", "Amazon", etc.
  constraints: ProblemConstraints;
  testCases: TestCase[];
  solutionTemplate: Record<ProgrammingLanguage, string>;
  hints: string[];
  editorial?: string;
  tags: string[];
  isActive: boolean;
  createdBy: string; // User ID
  createdAt: Date;
  updatedAt: Date;
  stats: ProblemStats;
}

export interface ProblemStats {
  totalSubmissions: number;
  successfulSubmissions: number;
  acceptanceRate: number;
  averageRating: number;
  ratingCount: number;
}

export interface ProblemFilters {
  difficulty?: ProblemDifficulty[];
  categories?: ProblemCategory[];
  companies?: string[];
  search?: string;
  solved?: boolean;
  attempted?: boolean;
}

export interface ProblemListResponse {
  problems: Problem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CodeSubmission {
  problemId: string;
  language: ProgrammingLanguage;
  code: string;
  userId: string;
}

export interface SubmissionResult {
  _id: string;
  problemId: string;
  userId: string;
  language: ProgrammingLanguage;
  code: string;
  status: SubmissionStatus;
  testCaseResults: TestCaseResult[];
  executionTime: number;
  memoryUsed: number;
  submittedAt: Date;
  contestId?: string;
  score: number;
  judgedAt?: Date;
  judgeServerId?: string;
  compilationOutput?: string;
  systemError?: string;
}

export enum SubmissionStatus {
  PENDING = "pending",
  RUNNING = "running",
  ACCEPTED = "accepted",
  WRONG_ANSWER = "wrong_answer",
  TIME_LIMIT_EXCEEDED = "time_limit_exceeded",
  MEMORY_LIMIT_EXCEEDED = "memory_limit_exceeded",
  RUNTIME_ERROR = "runtime_error",
  COMPILATION_ERROR = "compilation_error",
  SYSTEM_ERROR = "system_error",
}

export interface TestCaseResult {
  testCaseIndex: number;
  status: SubmissionStatus;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  executionTime: number;
  memoryUsed: number;
  errorMessage?: string;
}
