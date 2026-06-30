from django.db import models
from django.conf import settings


class Notification(models.Model):
    """A notification for a user."""

    class NotificationType(models.TextChoices):
        LIKE = 'like'
        COMMENT = 'comment'
        SHARE = 'share'
        FRIEND_REQUEST = 'friend-request'
        FRIEND_ACCEPTED = 'friend-accepted'
        MATCH = 'match'
        MESSAGE = 'message'

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='actions_performed'
    )
    type = models.CharField(max_length=20, choices=NotificationType.choices)
    message = models.TextField(blank=True, default='')
    is_read = models.BooleanField(default=False)

    # Optional references
    post_id = models.IntegerField(null=True, blank=True)
    comment_id = models.IntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.type} for {self.recipient} from {self.actor}"
