import { useState } from 'react';
import { MapPin, Briefcase, GraduationCap, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { User } from '@/types';

interface ProfileAboutProps {
  user: User;
  onUpdate: (fields: Partial<User>) => void;
}

export function ProfileAbout({ user, onUpdate }: ProfileAboutProps) {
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

  const handleSave = () => {
    onUpdate(aboutFields);
    toast.success('Profile updated');
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="mb-4">Profile Information</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="location" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location
                </Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={privacySettings.locationVisible}
                    onCheckedChange={(checked) =>
                      setPrivacySettings({ ...privacySettings, locationVisible: checked })
                    }
                  />
                  {privacySettings.locationVisible ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              <Input
                id="location"
                value={aboutFields.location}
                onChange={(e) =>
                  setAboutFields({ ...aboutFields, location: e.target.value })
                }
                placeholder="City, Country"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="education" className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Education
                </Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={privacySettings.educationVisible}
                    onCheckedChange={(checked) =>
                      setPrivacySettings({ ...privacySettings, educationVisible: checked })
                    }
                  />
                  {privacySettings.educationVisible ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              <Input
                id="education"
                value={aboutFields.education}
                onChange={(e) =>
                  setAboutFields({ ...aboutFields, education: e.target.value })
                }
                placeholder="University or School"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="workplace" className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Workplace
                </Label>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={privacySettings.workplaceVisible}
                    onCheckedChange={(checked) =>
                      setPrivacySettings({ ...privacySettings, workplaceVisible: checked })
                    }
                  />
                  {privacySettings.workplaceVisible ? (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </div>
              <Input
                id="workplace"
                value={aboutFields.workplace}
                onChange={(e) =>
                  setAboutFields({ ...aboutFields, workplace: e.target.value })
                }
                placeholder="Company or Organization"
              />
            </div>

            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
