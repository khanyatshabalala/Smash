import { useState } from 'react';
import { SignIn } from './components/auth/SignIn';
import { SignUp } from './components/auth/SignUp';
import { AppBar } from './components/AppBar';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { Feed } from './components/pages/Feed';
import { Discover } from './components/pages/Discover';
import { Notifications } from './components/pages/Notifications';
import { Inbox } from './components/pages/Inbox';
import { Profile } from './components/pages/Profile';
import { Settings } from './components/pages/Settings';
import { Toaster } from './components/ui/sonner';

export type Page = 'feed' | 'discover' | 'notifications' | 'inbox' | 'profile' | 'settings';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('feed');

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        {showSignUp ? (
          <SignUp
            onSignUp={() => setIsAuthenticated(true)}
            onSwitchToSignIn={() => setShowSignUp(false)}
          />
        ) : (
          <SignIn
            onSignIn={() => setIsAuthenticated(true)}
            onSwitchToSignUp={() => setShowSignUp(true)}
          />
        )}
        <Toaster />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppBar
        onPageChange={setCurrentPage}
      />
      
      <div className="flex">
        <Sidebar
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onLogout={() => setIsAuthenticated(false)}
        />
        
        <main className="flex-1 pt-16 pb-20 lg:pb-4 lg:ml-64">
          <div className="max-w-3xl mx-auto">
            {currentPage === 'feed' && <Feed />}
            {currentPage === 'discover' && <Discover />}
            {currentPage === 'notifications' && <Notifications />}
            {currentPage === 'inbox' && <Inbox />}
            {currentPage === 'profile' && <Profile />}
            {currentPage === 'settings' && <Settings onLogout={() => setIsAuthenticated(false)} />}
          </div>
        </main>
      </div>

      {/* Bottom navigation for mobile */}
      <BottomNav
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        notificationCount={2}
      />
      
      <Toaster />
    </div>
  );
}