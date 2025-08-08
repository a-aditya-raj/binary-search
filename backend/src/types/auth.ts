export interface User {
  _id: string;
  username: string;
  email: string;
  passwordHash: string;
  profile: UserProfile;
  stats: UserStats;
  preferences: UserPreferences;
  achievements: UserAchievement[];
  role: UserRole;
  emailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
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

export interface AuthResponse {
  token: string;
  user: Omit<User, "passwordHash">;
  expiresIn: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  username: string;
  iat: number;
  exp: number;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
}

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  MODERATOR = "moderator",
}

export interface UserPreferences {
  theme: "light" | "dark" | "auto";
  language: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  defaultProgrammingLanguage: string;
  codeEditorTheme: string;
  fontSize: number;
}

export interface UserAchievement {
  achievementId: string;
  unlockedAt: Date;
  progress?: number;
}
