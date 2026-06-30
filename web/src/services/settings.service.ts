import { apiClient } from './api';

export interface UserSettings {
  profile_visibility: 'public' | 'friends' | 'private';
  show_location: boolean;
  show_online_status: boolean;
  allow_tagging: boolean;
  like_notifications: boolean;
  comment_notifications: boolean;
  friend_request_notifications: boolean;
  match_notifications: boolean;
  message_notifications: boolean;
  email_notifications: boolean;
  two_factor_auth: boolean;
  login_alerts: boolean;
  theme: 'light' | 'dark' | 'system';
}

export async function getSettings(): Promise<UserSettings> {
  return apiClient<UserSettings>('/auth/settings/');
}

export async function updateSettings(data: Partial<UserSettings>): Promise<UserSettings> {
  return apiClient<UserSettings>('/auth/settings/', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}
