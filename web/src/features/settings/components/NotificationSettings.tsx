import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import * as settingsService from '@/services/settings.service';

export function NotificationSettings() {
  const [settings, setSettings] = useState({
    likeNotifications: true,
    commentNotifications: true,
    friendRequestNotifications: true,
    matchNotifications: true,
    messageNotifications: true,
    emailNotifications: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsService.getSettings()
      .then((data) => {
        setSettings({
          likeNotifications: data.like_notifications,
          commentNotifications: data.comment_notifications,
          friendRequestNotifications: data.friend_request_notifications,
          matchNotifications: data.match_notifications,
          messageNotifications: data.message_notifications,
          emailNotifications: data.email_notifications,
        });
      })
      .catch(() => {
        toast.error('Failed to load notification settings');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = async (key: string, value: boolean) => {
    const prev = { ...settings };
    setSettings((s) => ({ ...s, [key]: value }));

    const fieldMap: Record<string, string> = {
      likeNotifications: 'like_notifications',
      commentNotifications: 'comment_notifications',
      friendRequestNotifications: 'friend_request_notifications',
      matchNotifications: 'match_notifications',
      messageNotifications: 'message_notifications',
      emailNotifications: 'email_notifications',
    };

    try {
      await settingsService.updateSettings({ [fieldMap[key]]: value });
      toast.success('Setting updated');
    } catch {
      setSettings(prev);
      toast.error('Failed to update setting');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
        </CardTitle>
        <CardDescription>
          Choose what notifications you want to receive
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Like Notifications</Label>
              <p className="text-sm text-muted-foreground">When someone likes your post</p>
            </div>
            <Switch
              checked={settings.likeNotifications}
              onCheckedChange={(checked) => handleChange('likeNotifications', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Comment Notifications</Label>
              <p className="text-sm text-muted-foreground">When someone comments on your post</p>
            </div>
            <Switch
              checked={settings.commentNotifications}
              onCheckedChange={(checked) => handleChange('commentNotifications', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Friend Request Notifications</Label>
              <p className="text-sm text-muted-foreground">When someone sends you a friend request</p>
            </div>
            <Switch
              checked={settings.friendRequestNotifications}
              onCheckedChange={(checked) => handleChange('friendRequestNotifications', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Match Notifications</Label>
              <p className="text-sm text-muted-foreground">When you get a new match</p>
            </div>
            <Switch
              checked={settings.matchNotifications}
              onCheckedChange={(checked) => handleChange('matchNotifications', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Message Notifications</Label>
              <p className="text-sm text-muted-foreground">When you receive a new message</p>
            </div>
            <Switch
              checked={settings.messageNotifications}
              onCheckedChange={(checked) => handleChange('messageNotifications', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive notifications via email</p>
            </div>
            <Switch
              checked={settings.emailNotifications}
              onCheckedChange={(checked) => handleChange('emailNotifications', checked)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
