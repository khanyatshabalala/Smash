def create_notification(recipient, actor, notification_type, post_id=None, comment_id=None, message=''):
    """
    Create a notification for a user.
    Respects the user's notification preferences.
    Avoids creating self-notifications.
    """
    if recipient == actor:
        return None

    # Check recipient's notification preferences
    from users.models import UserSettings

    settings, _ = UserSettings.objects.get_or_create(user=recipient)

    # Map notification type to the settings field
    preference_map = {
        'like': settings.like_notifications,
        'comment': settings.comment_notifications,
        'share': settings.comment_notifications,  # shares use comment preference
        'friend-request': settings.friend_request_notifications,
        'friend-accepted': settings.friend_request_notifications,
        'match': settings.match_notifications,
        'message': settings.message_notifications,
    }

    # If the user has disabled this notification type, don't create it
    if not preference_map.get(notification_type, True):
        return None

    from .models import Notification
    return Notification.objects.create(
        recipient=recipient,
        actor=actor,
        type=notification_type,
        post_id=post_id,
        comment_id=comment_id,
        message=message,
    )
