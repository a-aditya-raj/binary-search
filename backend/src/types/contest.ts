import {
  ProblemDifficulty,
  ProblemCategory,
  Problem,
  SubmissionResult,
} from "./problem";

export enum ContestType {
  PRIVATE = "private",
  PUBLIC = "public",
  PRACTICE = "practice",
}

export enum ContestStatus {
  SCHEDULED = "scheduled",
  ACTIVE = "active",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export interface ContestSettings {
  duration: number; // in minutes
  problemCount: number;
  allowedLanguages: string[];
  difficultyMix: {
    easy: number;
    medium: number;
    hard: number;
  };
  categories: ProblemCategory[];
  isRealTimeSync: boolean;
  allowChat: boolean;
  showLeaderboard: boolean;
  allowLateSubmissions: boolean;
}

export interface Contest {
  _id: string;
  title: string;
  description: string;
  type: ContestType;
  status: ContestStatus;
  roomCode: string;
  createdBy: string; // User ID
  settings: ContestSettings;
  problems: string[]; // Problem IDs
  participants: ContestParticipant[];
  startTime: Date;
  endTime: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContestParticipant {
  userId: string;
  username: string;
  joinedAt: Date;
  isActive: boolean;
  score: number;
  rank: number;
  submissions: ContestSubmission[];
  lastActivity: Date;
}

export interface ContestSubmission {
  problemId: string;
  submissionId: string;
  submittedAt: Date;
  score: number;
  penalty: number; // in minutes
  isAccepted: boolean;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  score: number;
  rank: number;
  problemsSolved: number;
  totalSubmissions: number;
  penalty: number;
  lastSubmissionTime: Date;
  isActive: boolean;
}

export interface ContestProblemStats {
  problemId: string;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  averageAttempts: number;
  firstSolvedBy?: string;
  firstSolvedAt?: Date;
}

export interface CreateContestRequest {
  title: string;
  description: string;
  type: ContestType;
  settings: ContestSettings;
  startTime: Date;
  problemIds?: string[]; // Optional, will be auto-selected if not provided
}

export interface JoinContestRequest {
  roomCode: string;
}

export interface ContestActivity {
  type: "submission" | "join" | "leave" | "chat" | "problem_solved";
  userId: string;
  username: string;
  timestamp: Date;
  data: any;
}

export interface ContestChatMessage {
  _id: string;
  contestId: string;
  userId: string;
  username: string;
  message: string;
  timestamp: Date;
  isSystemMessage: boolean;
}

export interface RealTimeContestUpdate {
  type:
    | "leaderboard"
    | "submission"
    | "participant_join"
    | "participant_leave"
    | "contest_end"
    | "chat_message";
  contestId: string;
  data: any;
  timestamp: Date;
}

export interface ContestAnalytics {
  totalParticipants: number;
  averageScore: number;
  problemStats: ContestProblemStats[];
  participationOverTime: { time: Date; participants: number }[];
  submissionOverTime: { time: Date; submissions: number }[];
  languageDistribution: { language: string; count: number }[];
}
