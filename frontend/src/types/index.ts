export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  avatar: string;
  profile: UserProfile;
  stats: UserStats;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  avatar?: string;
  bio?: string;
  githubUrl?: string;
  linkedinUrl?: string;
}

export interface UserStats {
  problemsSolved: number;
  contestsParticipated: number;
  contestsWon: number;
  totalSubmissions: number;
  successfulSubmissions: number;
  averageRating: number;
  currentStreak: number;
  longestStreak: number;
}

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  MODERATOR = "moderator",
}

export interface Problem {
  _id: string;
  title: string;
  description: string;
  difficulty: ProblemDifficulty;
  category: ProblemCategory;
  tags: string[];
  examples: Example[];
  constraints: ProblemConstraints;
  testCases: TestCase[];
  solutionTemplate: Record<ProgrammingLanguage, string>;
  hints: string[];
  isActive: boolean;
  createdBy: string;
  stats: ProblemStats;
  createdAt: string;
  updatedAt: string;
}

export enum ProblemDifficulty {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard",
}

export enum ProblemCategory {
  ARRAY = "array",
  STRING = "string",
  LINKED_LIST = "linked_list",
  TREE = "tree",
  GRAPH = "graph",
  DYNAMIC_PROGRAMMING = "dynamic_programming",
  SORTING = "sorting",
  SEARCHING = "searching",
  MATH = "math",
  GREEDY = "greedy",
}

export enum ProgrammingLanguage {
  PYTHON = "python",
  JAVASCRIPT = "javascript",
  TYPESCRIPT = "typescript",
  JAVA = "java",
  CPP = "cpp",
}

export interface Example {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemConstraints {
  timeLimit: number;
  memoryLimit: number;
  inputSize: string;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  points: number;
}

export interface ProblemStats {
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  averageRating: number;
  difficulty: number;
}

export interface Contest {
  _id: string;
  title: string;
  description: string;
  type: ContestType;
  status: ContestStatus;
  startTime: string;
  endTime: string;
  maxParticipants?: number;
  problems: string[];
  participants: ContestParticipant[];
  roomCode?: string;
  createdBy: string;
  settings: ContestSettings;
  createdAt: string;
  updatedAt: string;
}

export enum ContestType {
  PUBLIC = "public",
  PRIVATE = "private",
  FRIEND_ONLY = "friend_only",
}

export enum ContestStatus {
  DRAFT = "draft",
  SCHEDULED = "scheduled",
  ACTIVE = "active",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export interface ContestParticipant {
  userId: string;
  username: string;
  joinedAt: string;
  isActive: boolean;
  score: number;
  rank: number;
  submissions: ContestSubmission[];
  lastActivity: string;
}

export interface ContestSubmission {
  problemId: string;
  submissionId: string;
  submittedAt: string;
  score: number;
  penalty: number;
  isAccepted: boolean;
}

export interface ContestSettings {
  allowViewOthersCode: boolean;
  freezeLeaderboard: boolean;
  freezeTime: number;
  penaltyPerWrongSubmission: number;
  maxSubmissionsPerProblem: number;
  enableHints: boolean;
  enableDiscussion: boolean;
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
  submittedAt: string;
  contestId?: string;
  score: number;
  judgedAt?: string;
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
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  status: SubmissionStatus;
  executionTime: number;
  memoryUsed: number;
  points: number;
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresIn: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}
