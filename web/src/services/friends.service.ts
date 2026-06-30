import { apiClient } from './api';

export interface FriendUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_image: string | null;
  bio: string;
}

export interface FriendshipResponse {
  id: number;
  friend: FriendUser;
  created_at: string;
}

export interface FriendRequestResponse {
  id: number;
  from_user: FriendUser;
  to_user: FriendUser;
  status: string;
  created_at: string;
  updated_at: string;
}

export async function getFriendsList(): Promise<FriendshipResponse[]> {
  return apiClient<FriendshipResponse[]>('/friends/');
}

export async function getFriendRequests(): Promise<FriendRequestResponse[]> {
  return apiClient<FriendRequestResponse[]>('/friends/requests/');
}

export async function sendFriendRequest(toUserId: number): Promise<FriendRequestResponse> {
  return apiClient<FriendRequestResponse>('/friends/requests/', {
    method: 'POST',
    body: JSON.stringify({ to_user: toUserId }),
  });
}

export async function acceptFriendRequest(requestId: number): Promise<void> {
  return apiClient<void>(`/friends/requests/${requestId}/accept/`, {
    method: 'POST',
  });
}

export async function declineFriendRequest(requestId: number): Promise<void> {
  return apiClient<void>(`/friends/requests/${requestId}/decline/`, {
    method: 'POST',
  });
}

export async function cancelFriendRequest(requestId: number): Promise<void> {
  return apiClient<void>(`/friends/requests/${requestId}/`, {
    method: 'DELETE',
  });
}

export async function removeFriend(userId: number): Promise<void> {
  return apiClient<void>(`/friends/${userId}/`, { method: 'DELETE' });
}

export async function getSuggestions(): Promise<FriendUser[]> {
  return apiClient<FriendUser[]>('/friends/suggestions/');
}
