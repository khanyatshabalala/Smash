import { apiClient } from './api';

export interface DiscoverUser {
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
}

export interface MatchResponse {
  id: number;
  matched_user: DiscoverUser;
  created_at: string;
}

export async function getDiscoverProfiles(): Promise<DiscoverUser[]> {
  return apiClient<DiscoverUser[]>('/matching/discover/');
}

export async function smashProfile(toUserId: number): Promise<{ matched: boolean }> {
  return apiClient<{ matched: boolean }>('/matching/smash/', {
    method: 'POST',
    body: JSON.stringify({ to_user: toUserId }),
  });
}

export async function passProfile(toUserId: number): Promise<void> {
  return apiClient<void>('/matching/pass/', {
    method: 'POST',
    body: JSON.stringify({ to_user: toUserId }),
  });
}

export async function getMatches(): Promise<MatchResponse[]> {
  return apiClient<MatchResponse[]>('/matching/matches/');
}
