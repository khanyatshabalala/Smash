import { Navigate, type RouteObject } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { FeedPage } from '@/features/feed';
import { DiscoverPage } from '@/features/discover';
import { NotificationsPage } from '@/features/notifications';
import { InboxPage } from '@/features/messaging';
import { ProfilePage } from '@/features/profile';
import { SettingsPage } from '@/features/settings';
import { SignInForm, SignUpForm } from '@/features/auth';
import { ProtectedRoute } from './ProtectedRoute';

export const routes: RouteObject[] = [
  // Public routes
  {
    path: '/login',
    element: <SignInForm />,
  },
  {
    path: '/signup',
    element: <SignUpForm />,
  },
  // Protected routes with layout
  {
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/feed', element: <FeedPage /> },
      { path: '/discover', element: <DiscoverPage /> },
      { path: '/notifications', element: <NotificationsPage /> },
      { path: '/inbox', element: <InboxPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
  // Redirects
  { path: '/', element: <Navigate to="/feed" replace /> },
  { path: '*', element: <Navigate to="/feed" replace /> },
];
