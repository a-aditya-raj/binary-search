import mongoose, { Schema, Document } from "mongoose";
import { Friendship, FriendshipStatus } from "../types/user";

export interface IFriendship extends Omit<Friendship, "_id">, Document {
  _id: mongoose.Types.ObjectId;
  accept(): Promise<void>;
  reject(): Promise<void>;
  block(): Promise<void>;
  isActive(): boolean;
  getOtherUser(currentUserId: string): string;
}

const FriendshipSchema = new Schema<IFriendship>(
  {
    userId1: {
      type: String,
      required: true,
      index: true,
    },
    userId2: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: Object.values(FriendshipStatus),
      default: FriendshipStatus.PENDING,
    },
    requestedBy: {
      type: String,
      required: true,
    },
    requestedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    acceptedAt: {
      type: Date,
      default: null,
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

// Compound indexes for efficient queries
FriendshipSchema.index({ userId1: 1, userId2: 1 }, { unique: true });
FriendshipSchema.index({ userId1: 1, status: 1 });
FriendshipSchema.index({ userId2: 1, status: 1 });
FriendshipSchema.index({ requestedBy: 1, status: 1 });

// Pre-save middleware to ensure userId1 < userId2 (for consistency)
FriendshipSchema.pre("save", function (this: IFriendship, next) {
  if (this.isNew) {
    const user1 = this.userId1;
    const user2 = this.userId2;

    if (user1 > user2) {
      // Swap users to maintain consistent ordering
      this.userId1 = user2;
      this.userId2 = user1;
    }

    // Prevent self-friendship
    if (user1 === user2) {
      const error = new Error("Users cannot be friends with themselves");
      return next(error);
    }
  }

  next();
});

// Instance method to accept friendship
FriendshipSchema.methods.accept = async function (
  this: IFriendship
): Promise<void> {
  if (this.status !== FriendshipStatus.PENDING) {
    throw new Error("Can only accept pending friend requests");
  }

  this.status = FriendshipStatus.ACCEPTED;
  this.acceptedAt = new Date();
  await this.save();
};

// Instance method to reject friendship
FriendshipSchema.methods.reject = async function (
  this: IFriendship
): Promise<void> {
  if (this.status !== FriendshipStatus.PENDING) {
    throw new Error("Can only reject pending friend requests");
  }

  await this.deleteOne();
};

// Instance method to block friendship
FriendshipSchema.methods.block = async function (
  this: IFriendship
): Promise<void> {
  this.status = FriendshipStatus.BLOCKED;
  await this.save();
};

// Instance method to check if friendship is active
FriendshipSchema.methods.isActive = function (this: IFriendship): boolean {
  return this.status === FriendshipStatus.ACCEPTED;
};

// Instance method to get the other user in the friendship
FriendshipSchema.methods.getOtherUser = function (
  this: IFriendship,
  currentUserId: string
): string {
  if (this.userId1 === currentUserId) {
    return this.userId2;
  } else if (this.userId2 === currentUserId) {
    return this.userId1;
  } else {
    throw new Error("Current user is not part of this friendship");
  }
};

// Static method to find friendship between two users
FriendshipSchema.statics.findBetweenUsers = function (
  userId1: string,
  userId2: string
) {
  const user1ObjectId = new mongoose.Types.ObjectId(userId1);
  const user2ObjectId = new mongoose.Types.ObjectId(userId2);

  // Ensure consistent ordering
  const [smallerId, largerId] = [user1ObjectId, user2ObjectId].sort((a, b) =>
    a.toString().localeCompare(b.toString())
  );

  return this.findOne({
    userId1: smallerId,
    userId2: largerId,
  });
};

// Static method to create friendship request
FriendshipSchema.statics.createRequest = async function (
  requesterId: string,
  targetUserId: string
): Promise<IFriendship> {
  // Check if friendship already exists
  const existingFriendship = await (this as any).findBetweenUsers(
    requesterId,
    targetUserId
  );

  if (existingFriendship) {
    if (existingFriendship.status === FriendshipStatus.PENDING) {
      throw new Error("Friend request already sent");
    } else if (existingFriendship.status === FriendshipStatus.ACCEPTED) {
      throw new Error("Users are already friends");
    } else if (existingFriendship.status === FriendshipStatus.BLOCKED) {
      throw new Error("Cannot send friend request - blocked");
    }
  }

  const requesterObjectId = new mongoose.Types.ObjectId(requesterId);
  const targetUserObjectId = new mongoose.Types.ObjectId(targetUserId);

  // Ensure consistent ordering
  const [userId1, userId2] = [requesterObjectId, targetUserObjectId].sort(
    (a, b) => a.toString().localeCompare(b.toString())
  );

  const friendship = new this({
    userId1,
    userId2,
    requestedBy: requesterObjectId,
    status: FriendshipStatus.PENDING,
  });

  return await friendship.save();
};

// Static method to get user's friends
FriendshipSchema.statics.getUserFriends = function (userId: string) {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  return this.find({
    $or: [{ userId1: userObjectId }, { userId2: userObjectId }],
    status: FriendshipStatus.ACCEPTED,
  }).populate(
    "userId1 userId2",
    "username profile.firstName profile.lastName profile.avatar"
  );
};

// Static method to get pending friend requests received by user
FriendshipSchema.statics.getPendingRequestsReceived = function (
  userId: string
) {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  return this.find({
    $or: [
      { userId1: userObjectId, requestedBy: { $ne: userObjectId } },
      { userId2: userObjectId, requestedBy: { $ne: userObjectId } },
    ],
    status: FriendshipStatus.PENDING,
  }).populate(
    "requestedBy",
    "username profile.firstName profile.lastName profile.avatar"
  );
};

// Static method to get pending friend requests sent by user
FriendshipSchema.statics.getPendingRequestsSent = function (userId: string) {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  return this.find({
    requestedBy: userObjectId,
    status: FriendshipStatus.PENDING,
  }).populate(
    "userId1 userId2",
    "username profile.firstName profile.lastName profile.avatar"
  );
};

// Static method to get mutual friends between two users
FriendshipSchema.statics.getMutualFriends = async function (
  userId1: string,
  userId2: string
) {
  const user1Friends = await (this as any).getUserFriends(userId1);
  const user2Friends = await (this as any).getUserFriends(userId2);

  const user1FriendIds = user1Friends.map((friendship: IFriendship) =>
    friendship.getOtherUser(userId1)
  );

  const user2FriendIds = user2Friends.map((friendship: IFriendship) =>
    friendship.getOtherUser(userId2)
  );

  const mutualFriendIds = user1FriendIds.filter((id) =>
    user2FriendIds.includes(id)
  );

  return mutualFriendIds;
};

// Static method to check if users are friends
FriendshipSchema.statics.areFriends = async function (
  userId1: string,
  userId2: string
): Promise<boolean> {
  const friendship = await (this as any).findBetweenUsers(userId1, userId2);
  return friendship ? friendship.isActive() : false;
};

// Static method to get friendship status between users
FriendshipSchema.statics.getFriendshipStatus = async function (
  userId1: string,
  userId2: string
): Promise<FriendshipStatus | null> {
  const friendship = await (this as any).findBetweenUsers(userId1, userId2);
  return friendship ? friendship.status : null;
};

// Static method to remove friendship
FriendshipSchema.statics.removeFriendship = async function (
  userId1: string,
  userId2: string
): Promise<void> {
  const friendship = await (this as any).findBetweenUsers(userId1, userId2);

  if (!friendship) {
    throw new Error("Friendship not found");
  }

  await friendship.deleteOne();
};

// Virtual for friendship duration (only for accepted friendships)
FriendshipSchema.virtual("friendshipDuration").get(function (
  this: IFriendship
) {
  if (this.status === FriendshipStatus.ACCEPTED && this.acceptedAt) {
    return Date.now() - this.acceptedAt.getTime();
  }
  return null;
});

// Virtual for request age
FriendshipSchema.virtual("requestAge").get(function (this: IFriendship) {
  return Date.now() - this.requestedAt.getTime();
});

export const FriendshipModel = mongoose.model<IFriendship>(
  "Friendship",
  FriendshipSchema
);
