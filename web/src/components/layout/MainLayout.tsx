import { Outlet } from 'react-router-dom';
import { AppBar } from './AppBar';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppBar />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 pt-16 pb-20 lg:pb-4 lg:ml-64">
          <div className="max-w-3xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
