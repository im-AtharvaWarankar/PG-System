from django.db import models
from atomicloops.models import AtomicBaseModel
from django.conf import settings


class Notification(AtomicBaseModel):
    class Type(models.TextChoices):
        BOOKING = 'booking', 'Booking'
        LEAD = 'lead', 'Lead'
        VISIT = 'visit', 'Visit'
        PAYMENT = 'payment', 'Payment'
        SYSTEM = 'system', 'System'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=Type.choices, default=Type.SYSTEM)
    entity_id = models.UUIDField(null=True, blank=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['-createdAt']
        indexes = [
            models.Index(fields=['user', 'is_read']),
        ]

    def __str__(self):
        return f"{self.notification_type} — {self.title}"
