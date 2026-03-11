from django.db import models
from atomicloops.models import AtomicBaseModel
from django.conf import settings


class ActivityLog(AtomicBaseModel):
    entity_type = models.CharField(max_length=100)
    entity_id = models.UUIDField()
    action = models.CharField(max_length=200)
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='activity_logs',
    )
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ['-createdAt']
        indexes = [
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['performed_by']),
        ]

    def __str__(self):
        return f"{self.action} on {self.entity_type}({self.entity_id})"
