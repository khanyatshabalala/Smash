from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user model for Smash platform."""

    email = models.EmailField(unique=True, blank=True, null=True)
    cell_number = models.CharField(max_length=20, unique=True)
    date_of_birth = models.DateField()
    gender = models.CharField(max_length=20)
    bio = models.TextField(blank=True, default='')
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, default='')
    education = models.CharField(max_length=255, blank=True, default='')
    workplace = models.CharField(max_length=255, blank=True, default='')
    interests = models.JSONField(default=list, blank=True)  # e.g. ["Music", "Photography", "Travel"]

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'cell_number'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name', 'date_of_birth', 'gender']

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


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
