// Type definitions for Smash platform — matches Django API response shapes

export type Page = 'feed' | 'discover' | 'notifications' | 'inbox' | 'profile' | 'settings';

export type PostType = 'text' | 'image' | 'image-caption' | 'video' | 'video-caption' | 'live';
export type CommentType = 'text' | 'image' | 'video' | 'voice';
export type NotificationType = 'like' | 'comment' | 'share' | 'friend-request' | 'friend-accepted' | 'match' | 'message';
export type FriendStatus = 'none' | 'requested' | 'incoming' | 'friends';

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email?: string | null;
  cell_number: string;
  date_of_birth: string;
  gender: string;
  bio?: string;
  profile_image?: string | null;
  location?: string;
  education?: string;
  workplace?: string;
  interests?: string[];
  created_at?: string;
}

export interface PostUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
  is_active?: boolean;
}

export interface Post {
  id: number;
  user: PostUser;
  type: PostType;
  content: string;
  media: string | null;
  caption: string;
  privacy: 'public' | 'friends' | 'private';
  is_pinned: boolean;
  live_title: string;
  live_description: string;
  allow_live_comments: boolean;
  created_at: string;
  updated_at: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  user_has_liked: boolean;
}

export interface Comment {
  id: number;
  post: number;
  user: PostUser;
  parent: number | null;
  type: CommentType;
  content: string;
  media: string | null;
  created_at: string;
  likes_count: number;
  user_has_liked: boolean;
  reactions: CommentReaction[];
  replies: Comment[];
}

export interface CommentReaction {
  id: number;
  user: number;
  emoji: string;
  created_at: string;
}

export interface Notification {
  id: number;
  actor: PostUser;
  type: NotificationType;
  message: string;
  is_read: boolean;
  post_id: number | null;
  comment_id: number | null;
  created_at: string;
}

export interface Conversation {
  id: number;
  participants: PostUser[];
  last_message: Message | null;
  created_at: string;
  updated_at: string;
  unreadCount?: number; // computed client-side from unread messages
}

export interface Message {
  id: number;
  conversation: number;
  sender: PostUser;
  type: 'text' | 'image' | 'video' | 'voice';
  content: string;
  media: string | null;
  is_read: boolean;
  created_at: string;
  reactions: MessageReaction[];
}

export interface MessageReaction {
  id: number;
  user: number;
  emoji: string;
  created_at: string;
}

export interface DiscoverProfile {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
  bio: string;
  gender: string;
  date_of_birth: string;
  location: string;
  education: string;
  workplace: string;
  interests: string[];
  mutual_friends_count: number;
}
