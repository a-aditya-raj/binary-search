import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";
import {
  User,
  UserProfile,
  UserStats,
  UserPreferences,
  UserAchievement,
  UserRole,
} from "../types/auth";

export interface IUser extends Omit<User, "_id">, Document {
  _id: mongoose.Types.ObjectId;
  comparePassword(password: string): Promise<boolean>;
  updateStats(update: Partial<UserStats>): Promise<void>;
  addAchievement(achievementId: string): Promise<void>;
}

const UserProfileSchema = new Schema<UserProfile>(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    avatar: { type: String, default: null },
    bio: { type: String, maxlength: 500, default: "" },
    githubUrl: { type: String, default: null },
    linkedinUrl: { type: String, default: null },
  },
  { _id: false }
);

const UserStatsSchema = new Schema<UserStats>(
  {
    problemsSolved: { type: Number, default: 0, min: 0 },
    contestsParticipated: { type: Number, default: 0, min: 0 },
    contestsWon: { type: Number, default: 0, min: 0 },
    totalSubmissions: { type: Number, default: 0, min: 0 },
    successfulSubmissions: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    currentStreak: { type: Number, default: 0, min: 0 },
    longestStreak: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const EmailNotificationsSchema = new Schema(
  {
    contestInvites: { type: Boolean, default: true },
    friendRequests: { type: Boolean, default: true },
    weeklyDigest: { type: Boolean, default: true },
    achievementUnlocked: { type: Boolean, default: true },
  },
  { _id: false }
);

const PrivacySettingsSchema = new Schema(
  {
    showProfile: { type: Boolean, default: true },
    showStats: { type: Boolean, default: true },
    showActivity: { type: Boolean, default: true },
  },
  { _id: false }
);

const UserPreferencesSchema = new Schema<UserPreferences>(
  {
    theme: { type: String, enum: ["light", "dark", "auto"], default: "light" },
    language: { type: String, default: "en" },
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    defaultProgrammingLanguage: { type: String, default: "javascript" },
    codeEditorTheme: { type: String, default: "vs-dark" },
    fontSize: { type: Number, default: 14, min: 8, max: 24 },
  },
  { _id: false }
);

const UserAchievementSchema = new Schema<UserAchievement>(
  {
    achievementId: {
      type: String,
      required: true,
    },
    unlockedAt: { type: Date, default: Date.now },
    progress: { type: Number, min: 0, max: 100 },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-zA-Z0-9]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    passwordHash: {
      type: String,
      required: true,
      minlength: 60,
    },
    profile: {
      type: UserProfileSchema,
      required: true,
    },
    stats: {
      type: UserStatsSchema,
      default: () => ({}),
    },
    preferences: {
      type: UserPreferencesSchema,
      default: () => ({}),
    },
    achievements: [UserAchievementSchema],
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.USER,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      default: null,
    },
    passwordResetToken: {
      type: String,
      default: null,
    },
    passwordResetExpires: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete (ret as any).passwordHash;
        delete (ret as any).emailVerificationToken;
        delete (ret as any).passwordResetToken;
        delete (ret as any).passwordResetExpires;
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

// Indexes (email and username already have unique indexes from schema definition)
UserSchema.index({ "stats.problemsSolved": -1 });
UserSchema.index({ "stats.contestsWon": -1 });
UserSchema.index({ createdAt: -1 });
UserSchema.index({ lastLoginAt: -1 });

// Pre-validate middleware to hash password before validators run
UserSchema.pre("validate", async function (this: IUser, next) {
  if (!this.isModified("passwordHash")) {
    return next();
  }

  try {
    const saltRounds = 12;
    this.passwordHash = await bcrypt.hash(this.passwordHash, saltRounds);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Instance method to compare password
UserSchema.methods.comparePassword = async function (
  this: IUser,
  password: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(password, this.passwordHash);
  } catch (error) {
    return false;
  }
};

// Instance method to update user stats
UserSchema.methods.updateStats = async function (
  this: IUser,
  update: Partial<UserStats>
): Promise<void> {
  Object.assign(this.stats, update);

  // Update success rate
  if (this.stats.totalSubmissions > 0) {
    this.stats.averageRating =
      (this.stats.successfulSubmissions / this.stats.totalSubmissions) * 5;
  }

  await this.save();
};

// Instance method to add achievement
UserSchema.methods.addAchievement = async function (
  this: IUser,
  achievementId: string
): Promise<void> {
  const existingAchievement = this.achievements.find(
    (a: UserAchievement) => a.achievementId.toString() === achievementId
  );

  if (!existingAchievement) {
    this.achievements.push({
      achievementId: achievementId,
      unlockedAt: new Date(),
      progress: 100,
    });

    await this.save();
  }
};

// Static method to find by email or username
UserSchema.statics.findByEmailOrUsername = function (identifier: string) {
  const isEmail = identifier.includes("@");
  const query = isEmail ? { email: identifier } : { username: identifier };
  return this.findOne(query);
};

// Static method to get leaderboard
UserSchema.statics.getLeaderboard = function (limit: number = 10) {
  return this.find({ isActive: true })
    .sort({ "stats.problemsSolved": -1, "stats.contestsWon": -1 })
    .limit(limit)
    .select("username profile.firstName profile.lastName profile.avatar stats");
};

// Virtual for full name
UserSchema.virtual("fullName").get(function (this: IUser) {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Virtual for success rate
UserSchema.virtual("successRate").get(function (this: IUser) {
  if (this.stats.totalSubmissions === 0) return 0;
  return (this.stats.successfulSubmissions / this.stats.totalSubmissions) * 100;
});

export const UserModel = mongoose.model<IUser>("User", UserSchema);
