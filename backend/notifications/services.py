from django.contrib.auth import get_user_model
from .models import Notification

User = get_user_model()


def send_notification(user_id, title, message, notification_type='system', entity_id=None):
    """
    Create an in-app notification for a user.

    Args:
        user_id: PK of the user to notify
        title (str): Short notification title
        message (str): Full notification body
        notification_type (str): One of Notification.Type choices
        entity_id (UUID): Optional related entity PK
    """
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return None

    return Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notification_type=notification_type,
        entity_id=entity_id,
    )
