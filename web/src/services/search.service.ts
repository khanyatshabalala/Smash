import { apiClient } from './api';

export interface SearchUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  cell_number: string;
  profile_image: string | null;
  bio: string;
  location: string;
}

export async function searchUsers(query: string): Promise<SearchUser[]> {
  if (!query || query.length < 2) return [];
  return apiClient<SearchUser[]>(`/auth/search/?q=${encodeURIComponent(query)}`);
}
