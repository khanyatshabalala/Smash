from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user model for Smash platform — email is primary identity."""

    email = models.EmailField(unique=True)  # Required — primary login & recovery
    cell_number = models.CharField(max_length=20, blank=True, default='')  # Optional profile field
    date_of_birth = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=20, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, default='')
    education = models.CharField(max_length=255, blank=True, default='')
    workplace = models.CharField(max_length=255, blank=True, default='')
    interests = models.JSONField(default=list, blank=True)

    # Email verification
    is_email_verified = models.BooleanField(default=False)
    email_verification_token = models.CharField(max_length=64, blank=True, default='')

    # Password reset
    password_reset_token = models.CharField(max_length=64, blank=True, default='')
    password_reset_expires = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.first_name:
            self.first_name = self.first_name.strip().capitalize()
        if self.last_name:
            self.last_name = self.last_name.strip().capitalize()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.first_name} {self.last_name} <{self.email}>"


class UserSettings(models.Model):
    """User preferences and settings."""

    class ThemeChoice(models.TextChoices):
        LIGHT = 'light'
        DARK = 'dark'
        SYSTEM = 'system'

    class ProfileVisibility(models.TextChoices):
        PUBLIC = 'public'
        FRIENDS = 'friends'
        PRIVATE = 'private'

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='settings')

    # Privacy
    profile_visibility = models.CharField(max_length=10, choices=ProfileVisibility.choices, default=ProfileVisibility.PUBLIC)
    show_location = models.BooleanField(default=True)
    show_education = models.BooleanField(default=True)
    show_workplace = models.BooleanField(default=True)
    show_online_status = models.BooleanField(default=True)
    allow_tagging = models.BooleanField(default=True)

    # Notifications
    like_notifications = models.BooleanField(default=True)
    comment_notifications = models.BooleanField(default=True)
    friend_request_notifications = models.BooleanField(default=True)
    match_notifications = models.BooleanField(default=True)
    message_notifications = models.BooleanField(default=True)
    email_notifications = models.BooleanField(default=False)

    # Security
    two_factor_auth = models.BooleanField(default=False)
    login_alerts = models.BooleanField(default=True)

    # Appearance
    theme = models.CharField(max_length=10, choices=ThemeChoice.choices, default=ThemeChoice.LIGHT)

    def __str__(self):
        return f"Settings for {self.user}"
