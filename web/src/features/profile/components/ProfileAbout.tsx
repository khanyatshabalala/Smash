import { useState, useEffect } from 'react';
import { MapPin, Briefcase, GraduationCap, Eye, EyeOff, Edit } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import * as authService from '@/services/auth.service';
import * as settingsService from '@/services/settings.service';
import type { User } from '@/types';

interface ProfileAboutProps {
  user: User;
  onUpdate: (fields: Partial<User>) => void;
}

export function ProfileAbout({ user, onUpdate }: ProfileAboutProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [aboutFields, setAboutFields] = useState({
    location: user.location || '',
    education: user.education || '',
    workplace: user.workplace || ''
  });
  const [privacySettings, setPrivacySettings] = useState({
    locationVisible: true,
    educationVisible: true,
    workplaceVisible: true
  });

  useEffect(() => {
    settingsService.getSettings()
      .then((data) => {
        setPrivacySettings({
          locationVisible: data.show_location,
          educationVisible: data.show_education,
          workplaceVisible: data.show_workplace,
        });
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    try {
      await authService.updateProfile(aboutFields);
      onUpdate(aboutFields);
      setIsEditing(false);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const handlePrivacyToggle = async (field: string, value: boolean) => {
    const fieldMap: Record<string, string> = {
      locationVisible: 'show_location',
      educationVisible: 'show_education',
      workplaceVisible: 'show_workplace',
    };
    setPrivacySettings(prev => ({ ...prev, [field]: value }));
    try {
      await settingsService.updateSettings({ [fieldMap[field]]: value });
    } catch {
      setPrivacySettings(prev => ({ ...prev, [field]: !value }));
      toast.error('Failed to update visibility');
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3>Profile Information</h3>
            {!isEditing && (
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                <Edit className="h-3 w-3 mr-2" />
                Edit
              </Button>
            )}
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location
                </Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={privacySettings.locationVisible}
                    onCheckedChange={(checked) => handlePrivacyToggle('locationVisible', checked)}
                  />
                  {privacySettings.locationVisible ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              {isEditing ? (
                <Input
                  value={aboutFields.location}
                  onChange={(e) => setAboutFields({ ...aboutFields, location: e.target.value })}
                  placeholder="City, Country"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {aboutFields.location || 'Not set'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Education
                </Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={privacySettings.educationVisible}
                    onCheckedChange={(checked) => handlePrivacyToggle('educationVisible', checked)}
                  />
                  {privacySettings.educationVisible ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              {isEditing ? (
                <Input
                  value={aboutFields.education}
                  onChange={(e) => setAboutFields({ ...aboutFields, education: e.target.value })}
                  placeholder="University or School"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {aboutFields.education || 'Not set'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Workplace
                </Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={privacySettings.workplaceVisible}
                    onCheckedChange={(checked) => handlePrivacyToggle('workplaceVisible', checked)}
                  />
                  {privacySettings.workplaceVisible ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              {isEditing ? (
                <Input
                  value={aboutFields.workplace}
                  onChange={(e) => setAboutFields({ ...aboutFields, workplace: e.target.value })}
                  placeholder="Company or Organization"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {aboutFields.workplace || 'Not set'}
                </p>
              )}
            </div>

            {isEditing && (
              <div className="flex gap-2">
                <Button onClick={handleSave}>Save Changes</Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setAboutFields({
                      location: user.location || '',
                      education: user.education || '',
                      workplace: user.workplace || '',
                    });
                    setIsEditing(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
