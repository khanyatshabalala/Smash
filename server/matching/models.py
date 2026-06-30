from django.db import models
from django.conf import settings


class SmashAction(models.Model):
    """
    A private 'smash' or 'pass' action on another user's profile.
    This is NEVER exposed to the target user unless mutual.
    """

    class Action(models.TextChoices):
        SMASH = 'smash'
        PASS = 'pass'

    from_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='smash_actions_given'
    )
    to_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='smash_actions_received'
    )
    action = models.CharField(max_length=5, choices=Action.choices)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['from_user', 'to_user'], name='unique_smash_action'),
        ]

    def __str__(self):
        return f"{self.from_user} -> {self.to_user} ({self.action})"


class Match(models.Model):
    """
    A mutual match — created ONLY when both users smash each other.
    Both users are notified only at this point.
    """
    user1 = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='matches_as_user1'
    )
    user2 = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='matches_as_user2'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user1', 'user2'], name='unique_match'),
        ]

    def __str__(self):
        return f"Match: {self.user1} <-> {self.user2}"
