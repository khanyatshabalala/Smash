// Type definitions for Smash platform

export type Page = 'feed' | 'discover' | 'notifications' | 'inbox' | 'profile' | 'settings';

export type PostType = 'text' | 'image' | 'image-caption' | 'video' | 'video-caption' | 'live';
export type CommentType = 'text' | 'image' | 'video' | 'voice';
export type NotificationType = 'like' | 'comment' | 'share' | 'friend-request' | 'match' | 'message';
export type FriendStatus = 'none' | 'requested' | 'incoming' | 'friends';
export type DiscoverAction = 'smash' | 'pass' | null;

export interface User {
  id: string;
  name: string;
  surname: string;
  email?: string;
  cellNumber: string;
  dateOfBirth: string;
  gender: string;
  bio?: string;
  profileImage?: string;
  location?: string;
  education?: string;
  workplace?: string;
}

export interface Post {
  id: string;
  userId: string;
  user: User;
  type: PostType;
  content?: string;
  mediaUrl?: string;
  caption?: string;
  timestamp: string;
  privacy: 'public' | 'friends' | 'private';
  likes: string[];
  comments: Comment[];
  shares: number;
  isPinned?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  user: User;
  type: CommentType;
  content?: string;
  mediaUrl?: string;
  caption?: string;
  timestamp: string;
  likes: string[];
  replies: Comment[];
}

export interface Notification {
  id: string;
  type: NotificationType;
  fromUser: User;
  timestamp: string;
  read: boolean;
  postId?: string;
  commentId?: string;
  message?: string;
}

export interface Conversation {
  id: string;
  participants: User[];
  lastMessage: Message;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  type: 'text' | 'image' | 'video' | 'voice';
  content?: string;
  mediaUrl?: string;
  timestamp: string;
  reactions: { userId: string; emoji: string }[];
}

export interface DiscoverProfile {
  user: User;
  status: FriendStatus;
  action?: DiscoverAction;
  mutualFriends?: number;
  distance?: string;
  interests?: string[];
}
