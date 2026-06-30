import { apiClient } from './api';

export interface NotificationActor {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
}

export interface NotificationResponse {
  id: number;
  actor: NotificationActor;
  type: string;
  message: string;
  is_read: boolean;
  post_id: number | null;
  comment_id: number | null;
  created_at: string;
}

export interface PaginatedNotifications {
  count: number;
  next: string | null;
  previous: string | null;
  results: NotificationResponse[];
}

export async function getNotifications(page = 1): Promise<PaginatedNotifications> {
  return apiClient<PaginatedNotifications>(`/notifications/?page=${page}`);
}

export async function markAsRead(notificationId: number): Promise<void> {
  return apiClient<void>(`/notifications/${notificationId}/read/`, {
    method: 'POST',
  });
}

export async function markAllAsRead(): Promise<void> {
  return apiClient<void>('/notifications/read-all/', { method: 'POST' });
}

export async function getUnreadCount(): Promise<{ unread_count: number }> {
  return apiClient<{ unread_count: number }>('/notifications/unread-count/');
}
