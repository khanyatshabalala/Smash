import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PrivacySettings } from './PrivacySettings';
import { NotificationSettings } from './NotificationSettings';
import { SecuritySettings } from './SecuritySettings';
import { AppearanceSettings } from './AppearanceSettings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/features/auth/context/AuthContext';

export function SettingsPage() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen">
      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2>Settings</h2>
            <p className="text-muted-foreground mt-1">
              Manage your account settings and preferences
            </p>
          </div>
          {/* Logout button for mobile */}
          <Button
            variant="outline"
            className="lg:hidden flex-shrink-0"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        <PrivacySettings />
        <NotificationSettings />
        <SecuritySettings />
        <AppearanceSettings />

        {/* Danger Zone */}
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>
              Irreversible actions for your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive">
              Deactivate Account
            </Button>
            <Button variant="destructive" className="w-full justify-start">
              Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
