import { apiClient } from './api';

export interface PostResponse {
  id: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_image: string | null;
  };
  type: string;
  content: string;
  media: string | null;
  caption: string;
  privacy: string;
  is_pinned: boolean;
  live_title: string;
  live_description: string;
  allow_live_comments: boolean;
  shared_comment: CommentResponse | null;
  created_at: string;
  updated_at: string;
  comments_count: number;
  likes_count: number;
  shares_count: number;
  user_has_liked: boolean;
}

export interface EmbeddedPostData {
  id: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_image: string | null;
  };
  type: string;
  content: string;
  media: string | null;
  caption: string;
  created_at: string;
  privacy: string;
}

export interface CommentResponse {
  id: number;
  post: number;
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_image: string | null;
  };
  parent: number | null;
  type: string;
  content: string;
  media: string | null;
  created_at: string;
  replies: CommentResponse[];
  likes_count: number;
  original_post: EmbeddedPostData | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export async function getPosts(page = 1): Promise<PaginatedResponse<PostResponse>> {
  return apiClient<PaginatedResponse<PostResponse>>(`/posts/?page=${page}`);
}

export async function getPostById(id: number): Promise<PostResponse> {
  return apiClient<PostResponse>(`/posts/${id}/`);
}

export async function createPost(data: {
  content?: string;
  type?: string;
  caption?: string;
  privacy?: string;
}): Promise<PostResponse> {
  return apiClient<PostResponse>('/posts/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function createPostWithMedia(data: {
  content?: string;
  type: string;
  caption?: string;
  privacy?: string;
  media: File;
}): Promise<PostResponse> {
  const formData = new FormData();
  formData.append('media', data.media);
  formData.append('type', data.type);
  if (data.content) formData.append('content', data.content);
  if (data.caption) formData.append('caption', data.caption);
  if (data.privacy) formData.append('privacy', data.privacy);

  return apiClient<PostResponse>('/posts/', {
    method: 'POST',
    body: formData,
  });
}

export async function updatePost(id: number, data: Partial<PostResponse>): Promise<PostResponse> {
  return apiClient<PostResponse>(`/posts/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deletePost(id: number): Promise<void> {
  return apiClient<void>(`/posts/${id}/`, { method: 'DELETE' });
}

export async function likePost(postId: number): Promise<void> {
  return apiClient<void>(`/posts/${postId}/like/`, { method: 'POST' });
}

export async function unlikePost(postId: number): Promise<void> {
  return apiClient<void>(`/posts/${postId}/like/`, { method: 'DELETE' });
}

export async function getComments(postId: number): Promise<CommentResponse[]> {
  return apiClient<CommentResponse[]>(`/posts/${postId}/comments/`);
}

export async function addComment(postId: number, data: {
  content: string;
  type?: string;
  parent?: number | null;
}): Promise<CommentResponse> {
  return apiClient<CommentResponse>(`/posts/${postId}/comments/`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function addMediaComment(postId: number, data: {
  media: File;
  type: 'image' | 'video' | 'voice';
  content?: string;
  parent?: number | null;
}): Promise<CommentResponse> {
  const formData = new FormData();
  formData.append('media', data.media);
  formData.append('type', data.type);
  if (data.content) formData.append('content', data.content);
  if (data.parent) formData.append('parent', String(data.parent));

  return apiClient<CommentResponse>(`/posts/${postId}/comments/`, {
    method: 'POST',
    body: formData,
  });
}

export async function sharePost(postId: number): Promise<void> {
  return apiClient<void>(`/posts/${postId}/share/`, { method: 'POST' });
}
