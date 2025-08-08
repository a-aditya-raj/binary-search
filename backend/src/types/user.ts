export interface Friendship {
  _id: string;
  userId1: string;
  userId2: string;
  status: FriendshipStatus;
  requestedBy: string;
  requestedAt: Date;
  acceptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum FriendshipStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  BLOCKED = "blocked",
}

export interface FriendRequest {
  friendshipId: string;
  fromUser: {
    id: string;
    username: string;
    avatar?: string;
  };
  requestedAt: Date;
}

export interface Friend {
  userId: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: Date;
  friendshipDate: Date;
  mutualFriends: number;
}

export interface UserActivity {
  _id: string;
  userId: string;
  type: ActivityType;
  description: string;
  metadata: any;
  timestamp: Date;
}

export enum ActivityType {
  PROBLEM_SOLVED = "problem_solved",
  CONTEST_PARTICIPATED = "contest_participated",
  CONTEST_WON = "contest_won",
  FRIEND_ADDED = "friend_added",
  ACHIEVEMENT_UNLOCKED = "achievement_unlocked",
  STREAK_MILESTONE = "streak_milestone",
}

export interface UserPreferences {
  theme: "light" | "dark" | "auto";
  language: string;
  timezone: string;
  emailNotifications: {
    contestInvites: boolean;
    friendRequests: boolean;
    weeklyDigest: boolean;
    achievementUnlocked: boolean;
  };
  privacySettings: {
    showProfile: boolean;
    showStats: boolean;
    showActivity: boolean;
  };
}

export interface Achievement {
  _id: string;
  name: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  requirement: any;
  points: number;
  isActive: boolean;
}

export enum AchievementCategory {
  PROBLEM_SOLVING = "problem_solving",
  CONTESTS = "contests",
  SOCIAL = "social",
  STREAKS = "streaks",
  SPECIAL = "special",
}

export interface UserAchievement {
  achievementId: string;
  unlockedAt: Date;
  progress?: number;
}

export interface UserSession {
  _id: string;
  userId: string;
  token: string;
  deviceInfo: {
    userAgent: string;
    ip: string;
    location?: string;
  };
  createdAt: Date;
  expiresAt: Date;
  isActive: boolean;
}

export interface UserNotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: Date;
  expiresAt?: Date;
}

export enum NotificationType {
  FRIEND_REQUEST = "friend_request",
  CONTEST_INVITE = "contest_invite",
  ACHIEVEMENT = "achievement",
  SYSTEM = "system",
  CONTEST_REMINDER = "contest_reminder",
  WEEKLY_DIGEST = "weekly_digest",
}
