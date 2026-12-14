from django.db import models
from django.conf import settings


class Post(models.Model):
    """A user's post (text, image, video)."""

    class PostType(models.TextChoices):
        TEXT = 'text'
        IMAGE = 'image'
        IMAGE_CAPTION = 'image-caption'
        VIDEO = 'video'
        VIDEO_CAPTION = 'video-caption'
        LIVE = 'live'

    class Privacy(models.TextChoices):
        PUBLIC = 'public'
        FRIENDS = 'friends'
        PRIVATE = 'private'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='posts')
    type = models.CharField(max_length=20, choices=PostType.choices, default=PostType.TEXT)
    content = models.TextField(blank=True, default='')
    media = models.FileField(upload_to='posts/media/', blank=True, null=True)
    caption = models.TextField(blank=True, default='')
    privacy = models.CharField(max_length=10, choices=Privacy.choices, default=Privacy.FRIENDS)
    is_pinned = models.BooleanField(default=False)

    # Shared comment reference
    shared_comment = models.ForeignKey(
        'Comment',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='shared_in_posts'
    )

    # Live stream fields
    live_title = models.CharField(max_length=255, blank=True, default='')
    live_description = models.TextField(blank=True, default='')
    allow_live_comments = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user} - {self.type} ({self.created_at:%Y-%m-%d})"


class Comment(models.Model):
    """A comment on a post."""

    class CommentType(models.TextChoices):
        TEXT = 'text'
        IMAGE = 'image'
        VIDEO = 'video'
        VOICE = 'voice'

    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='comments')
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    type = models.CharField(max_length=10, choices=CommentType.choices, default=CommentType.TEXT)
    content = models.TextField(blank=True, default='')
    media = models.FileField(upload_to='comments/media/', blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.user} on {self.post_id}"


class Like(models.Model):
    """A like on a post or comment."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='likes')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, null=True, blank=True, related_name='likes')
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, null=True, blank=True, related_name='likes')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'post'], name='unique_post_like', condition=models.Q(post__isnull=False)),
            models.UniqueConstraint(fields=['user', 'comment'], name='unique_comment_like', condition=models.Q(comment__isnull=False)),
        ]

    def __str__(self):
        target = f"post {self.post_id}" if self.post else f"comment {self.comment_id}"
        return f"{self.user} liked {target}"


class Share(models.Model):
    """A share of a post."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='shares')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='shares')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'post'], name='unique_share'),
        ]


class CommentReaction(models.Model):
    """An emoji reaction on a comment."""
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, related_name='reactions')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='comment_reactions')
    emoji = models.CharField(max_length=10)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['comment', 'user'], name='unique_comment_reaction'),
        ]

    def __str__(self):
        return f"{self.user} reacted {self.emoji} on comment {self.comment_id}"
