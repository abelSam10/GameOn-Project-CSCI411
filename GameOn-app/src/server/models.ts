import mongoose, { Schema, Document } from 'mongoose';

// ============================================================
// MESSAGE SCHEMA
// ============================================================
export interface IMessage extends Document {
  sender: string; // user_id or username
  receiver: string; // user_id or username
  senderName?: string;
  receiverName?: string;
  message: string;
  isRead: boolean;
  sentDateTime: Date;
}

const messageSchema = new Schema<IMessage>({
  sender: { type: String, required: true, index: true },
  receiver: { type: String, required: true, index: true },
  senderName: { type: String },
  receiverName: { type: String },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false, index: true },
  sentDateTime: { type: Date, default: Date.now, index: true },
});

// Create compound index for efficient querying of conversations
messageSchema.index({ sender: 1, receiver: 1 });
messageSchema.index({ receiver: 1, sender: 1 });

export const Message = mongoose.model<IMessage>('Message', messageSchema);

// ============================================================
// INVITE SCHEMA
// ============================================================
export interface IInvite extends Document {
  gameId: string;
  sender: string; // user_id or username
  receiver: string; // user_id or username
  senderName?: string;
  receiverName?: string;
  message: string;
  isRead: boolean;
  sentDateTime: Date;
  response: 'pending' | 'accepted' | 'declined' | null;
}

const inviteSchema = new Schema<IInvite>({
  gameId: { type: String, required: true, index: true },
  sender: { type: String, required: true, index: true },
  receiver: { type: String, required: true, index: true },
  senderName: { type: String },
  receiverName: { type: String },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false, index: true },
  sentDateTime: { type: Date, default: Date.now, index: true },
  response: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
});

// Create compound index for querying user invites
inviteSchema.index({ receiver: 1, isRead: 1 });
inviteSchema.index({ sender: 1, receiver: 1 });

export const Invite = mongoose.model<IInvite>('Invite', inviteSchema);
