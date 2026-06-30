import { apiClient } from './api';
import type { User } from '@/types';

export interface LoginPayload {
  emailOrCell: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  surname: string;
  dateOfBirth: string;
  cellNumber: string;
  email?: string;
  gender: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiClient<AuthResponse>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  // Map frontend camelCase to Django snake_case
  const body = {
    username: payload.cellNumber, // Use cell number as username
    first_name: payload.name,
    last_name: payload.surname,
    date_of_birth: payload.dateOfBirth,
    cell_number: payload.cellNumber,
    email: payload.email || '',
    gender: payload.gender,
    password: payload.password,
  };

  return apiClient<AuthResponse>('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getProfile(): Promise<User> {
  return apiClient<User>('/auth/profile/');
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  return apiClient<User>('/auth/profile/', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function logout(): Promise<void> {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}
