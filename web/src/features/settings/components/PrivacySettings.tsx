import { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import * as settingsService from '@/services/settings.service';

export function PrivacySettings() {
  const [settings, setSettings] = useState({
    profileVisibility: 'public' as string,
    showLocation: true,
    showOnlineStatus: true,
    allowTagging: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsService.getSettings()
      .then((data) => {
        setSettings({
          profileVisibility: data.profile_visibility,
          showLocation: data.show_location,
          showOnlineStatus: data.show_online_status,
          allowTagging: data.allow_tagging,
        });
      })
      .catch(() => {
        toast.error('Failed to load privacy settings');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = async (key: string, value: unknown) => {
    const prev = { ...settings };
    setSettings((s) => ({ ...s, [key]: value }));

    const fieldMap: Record<string, string> = {
      profileVisibility: 'profile_visibility',
      showLocation: 'show_location',
      showOnlineStatus: 'show_online_status',
      allowTagging: 'allow_tagging',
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
            <Shield className="h-5 w-5" />
            Privacy & Visibility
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
          <Shield className="h-5 w-5" />
          Privacy & Visibility
        </CardTitle>
        <CardDescription>
          Control who can see your profile and content
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Profile Visibility</Label>
              <p className="text-sm text-muted-foreground">
                Who can see your profile
              </p>
            </div>
            <Select
              value={settings.profileVisibility}
              onValueChange={(value) => handleChange('profileVisibility', value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="friends">Friends Only</SelectItem>
                <SelectItem value="private">Private</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Show Location</Label>
              <p className="text-sm text-muted-foreground">
                Display your location on your profile
              </p>
            </div>
            <Switch
              checked={settings.showLocation}
              onCheckedChange={(checked) => handleChange('showLocation', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Show Online Status</Label>
              <p className="text-sm text-muted-foreground">
                Let others see when you're active
              </p>
            </div>
            <Switch
              checked={settings.showOnlineStatus}
              onCheckedChange={(checked) => handleChange('showOnlineStatus', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Tagging</Label>
              <p className="text-sm text-muted-foreground">
                Let friends tag you in posts
              </p>
            </div>
            <Switch
              checked={settings.allowTagging}
              onCheckedChange={(checked) => handleChange('allowTagging', checked)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
