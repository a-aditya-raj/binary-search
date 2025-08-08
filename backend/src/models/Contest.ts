import mongoose, { Schema, Document } from "mongoose";
import {
  Contest,
  ContestType,
  ContestStatus,
  ContestSettings,
  ContestParticipant,
  ContestSubmission,
  LeaderboardEntry,
} from "../types/contest";
import { ProblemCategory, ProgrammingLanguage } from "../types/problem";

export interface IContest extends Omit<Contest, "_id">, Document {
  _id: mongoose.Types.ObjectId;
  generateRoomCode(): string;
  addParticipant(userId: string, username: string): Promise<void>;
  removeParticipant(userId: string): Promise<void>;
  updateParticipantScore(
    userId: string,
    submission: ContestSubmission
  ): Promise<void>;
  getLeaderboard(): LeaderboardEntry[];
  isActive(): boolean;
  canJoin(): boolean;
  getTimeRemaining(): number;
}

const ContestSubmissionSchema = new Schema(
  {
    problemId: { type: Schema.Types.ObjectId, ref: "Problem", required: true },
    submissionId: {
      type: Schema.Types.ObjectId,
      ref: "Submission",
      required: true,
    },
    submittedAt: { type: Date, required: true },
    score: { type: Number, default: 0, min: 0 },
    penalty: { type: Number, default: 0, min: 0 }, // in minutes
    isAccepted: { type: Boolean, default: false },
  },
  { _id: false }
);

const ContestParticipantSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    joinedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    score: { type: Number, default: 0, min: 0 },
    rank: { type: Number, default: 0, min: 0 },
    submissions: [ContestSubmissionSchema],
    lastActivity: { type: Date, default: Date.now },
  },
  { _id: false }
);

const DifficultyMixSchema = new Schema(
  {
    easy: { type: Number, required: true, min: 0 },
    medium: { type: Number, required: true, min: 0 },
    hard: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ContestSettingsSchema = new Schema<ContestSettings>(
  {
    duration: { type: Number, required: true, min: 15, max: 180 }, // minutes
    problemCount: { type: Number, required: true, min: 1, max: 10 },
    allowedLanguages: [
      {
        type: String,
        enum: Object.values(ProgrammingLanguage),
        required: true,
      },
    ],
    difficultyMix: { type: DifficultyMixSchema, required: true },
    categories: [
      {
        type: String,
        enum: Object.values(ProblemCategory),
      },
    ],
    isRealTimeSync: { type: Boolean, default: true },
    allowChat: { type: Boolean, default: true },
    showLeaderboard: { type: Boolean, default: true },
    allowLateSubmissions: { type: Boolean, default: false },
  },
  { _id: false }
);

const ContestSchema = new Schema<IContest>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    type: {
      type: String,
      required: true,
      enum: Object.values(ContestType),
    },
    status: {
      type: String,
      default: ContestStatus.SCHEDULED,
      enum: Object.values(ContestStatus),
    },
    roomCode: {
      type: String,
      required: true,
      unique: true,
      length: 8,
      uppercase: true,
      match: /^[A-Z0-9]{8}$/,
    },
    createdBy: {
      type: String,
      required: true,
    },
    settings: {
      type: ContestSettingsSchema,
      required: true,
    },
    problems: [
      {
        type: Schema.Types.ObjectId,
        ref: "Problem",
      },
    ],
    participants: [ContestParticipantSchema],
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

// Indexes
ContestSchema.index({ roomCode: 1 }, { unique: true });
ContestSchema.index({ createdBy: 1 });
ContestSchema.index({ status: 1, startTime: 1 });
ContestSchema.index({ type: 1, status: 1 });
ContestSchema.index({ startTime: 1, endTime: 1 });
ContestSchema.index({ "participants.userId": 1 });

// Pre-save middleware to generate room code
ContestSchema.pre("save", function (this: IContest, next) {
  if (this.isNew && !this.roomCode) {
    this.roomCode = this.generateRoomCode();
  }

  // Calculate end time based on start time and duration
  if (this.isModified("startTime") || this.isModified("settings.duration")) {
    const durationMs = this.settings.duration * 60 * 1000; // Convert minutes to milliseconds
    this.endTime = new Date(this.startTime.getTime() + durationMs);
  }

  next();
});

// Pre-save middleware to update contest status
ContestSchema.pre("save", function (this: IContest, next) {
  const now = new Date();

  if (this.status === ContestStatus.SCHEDULED && now >= this.startTime) {
    this.status = ContestStatus.ACTIVE;
  } else if (this.status === ContestStatus.ACTIVE && now >= this.endTime) {
    this.status = ContestStatus.COMPLETED;
  }

  next();
});

// Instance method to generate room code
ContestSchema.methods.generateRoomCode = function (this: IContest): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Instance method to add participant
ContestSchema.methods.addParticipant = async function (
  this: IContest,
  userId: string,
  username: string
): Promise<void> {
  const existingParticipant = this.participants.find(
    (p) => p.userId.toString() === userId
  );

  if (existingParticipant) {
    existingParticipant.isActive = true;
    existingParticipant.lastActivity = new Date();
  } else {
    this.participants.push({
      userId: userId,
      username,
      joinedAt: new Date(),
      isActive: true,
      score: 0,
      rank: 0,
      submissions: [],
      lastActivity: new Date(),
    });
  }

  await this.save();
};

// Instance method to remove participant
ContestSchema.methods.removeParticipant = async function (
  this: IContest,
  userId: string
): Promise<void> {
  const participant = this.participants.find(
    (p) => p.userId.toString() === userId
  );

  if (participant) {
    participant.isActive = false;
    participant.lastActivity = new Date();
    await this.save();
  }
};

// Instance method to update participant score
ContestSchema.methods.updateParticipantScore = async function (
  this: IContest,
  userId: string,
  submission: ContestSubmission
): Promise<void> {
  const participant = this.participants.find(
    (p) => p.userId.toString() === userId
  );

  if (!participant) {
    throw new Error("Participant not found");
  }

  // Add or update submission
  const existingSubmissionIndex = participant.submissions.findIndex(
    (s) => s.problemId.toString() === submission.problemId.toString()
  );

  if (existingSubmissionIndex >= 0) {
    // Update existing submission if new one is better
    const existingSubmission = participant.submissions[existingSubmissionIndex];
    if (
      submission.score > existingSubmission.score ||
      (submission.score === existingSubmission.score &&
        submission.isAccepted &&
        !existingSubmission.isAccepted)
    ) {
      participant.submissions[existingSubmissionIndex] = submission;
    }
  } else {
    participant.submissions.push(submission);
  }

  // Recalculate total score
  participant.score = participant.submissions.reduce((total, sub) => {
    return total + sub.score - sub.penalty;
  }, 0);

  participant.lastActivity = new Date();

  // Update ranks for all participants
  (this as any).updateRanks();

  await this.save();
};

// Instance method to update ranks
ContestSchema.methods.updateRanks = function (this: IContest): void {
  // Sort participants by score (descending), then by last submission time (ascending)
  const sortedParticipants = this.participants
    .filter((p) => p.isActive)
    .sort((a, b) => {
      if (a.score !== b.score) {
        return b.score - a.score; // Higher score first
      }
      // If scores are equal, earlier submission wins
      const aLastSubmission = a.submissions.reduce(
        (latest, sub) => (sub.submittedAt > latest ? sub.submittedAt : latest),
        new Date(0)
      );
      const bLastSubmission = b.submissions.reduce(
        (latest, sub) => (sub.submittedAt > latest ? sub.submittedAt : latest),
        new Date(0)
      );

      return aLastSubmission.getTime() - bLastSubmission.getTime();
    });

  // Assign ranks
  sortedParticipants.forEach((participant, index) => {
    participant.rank = index + 1;
  });
};

// Instance method to get leaderboard
ContestSchema.methods.getLeaderboard = function (
  this: IContest
): LeaderboardEntry[] {
  return this.participants
    .filter((p) => p.isActive)
    .sort((a, b) => a.rank - b.rank)
    .map((p) => ({
      userId: p.userId.toString(),
      username: p.username,
      score: p.score,
      rank: p.rank,
      problemsSolved: p.submissions.filter((s) => s.isAccepted).length,
      totalSubmissions: p.submissions.length,
      penalty: p.submissions.reduce((total, s) => total + s.penalty, 0),
      lastSubmissionTime: p.submissions.reduce(
        (latest, s) => (s.submittedAt > latest ? s.submittedAt : latest),
        new Date(0)
      ),
      isActive: p.isActive,
    }));
};

// Instance method to check if contest is active
ContestSchema.methods.isActive = function (this: IContest): boolean {
  const now = new Date();
  return (
    this.status === ContestStatus.ACTIVE &&
    now >= this.startTime &&
    now < this.endTime
  );
};

// Instance method to check if contest can be joined
ContestSchema.methods.canJoin = function (this: IContest): boolean {
  const now = new Date();
  return (
    (this.status === ContestStatus.SCHEDULED && now < this.startTime) ||
    (this.status === ContestStatus.ACTIVE && now < this.endTime)
  );
};

// Instance method to get time remaining
ContestSchema.methods.getTimeRemaining = function (this: IContest): number {
  const now = new Date();
  if (this.status === ContestStatus.SCHEDULED) {
    return Math.max(0, this.startTime.getTime() - now.getTime());
  } else if (this.status === ContestStatus.ACTIVE) {
    return Math.max(0, this.endTime.getTime() - now.getTime());
  }
  return 0;
};

// Static method to find active contests
ContestSchema.statics.findActiveContests = function () {
  const now = new Date();
  return this.find({
    status: ContestStatus.ACTIVE,
    startTime: { $lte: now },
    endTime: { $gt: now },
  }).populate("createdBy", "username profile.firstName profile.lastName");
};

// Static method to find upcoming contests
ContestSchema.statics.findUpcomingContests = function () {
  const now = new Date();
  return this.find({
    status: ContestStatus.SCHEDULED,
    startTime: { $gt: now },
  }).populate("createdBy", "username profile.firstName profile.lastName");
};

// Static method to find by room code
ContestSchema.statics.findByRoomCode = function (roomCode: string) {
  return this.findOne({ roomCode: roomCode.toUpperCase() })
    .populate("problems")
    .populate("createdBy", "username profile.firstName profile.lastName");
};

// Virtual for duration in hours
ContestSchema.virtual("durationHours").get(function (this: IContest) {
  return this.settings.duration / 60;
});

// Virtual for participant count
ContestSchema.virtual("participantCount").get(function (this: IContest) {
  return this.participants.filter((p) => p.isActive).length;
});

export const ContestModel = mongoose.model<IContest>("Contest", ContestSchema);
