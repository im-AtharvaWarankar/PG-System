from django.db.models.signals import post_save
from django.dispatch import receiver


@receiver(post_save, sender='leads.Lead')
def log_lead_activity(sender, instance, created, **kwargs):
    """Log activity when a lead is created or updated."""
    from activity_log.services import log_activity
    action = 'created' if created else 'updated'
    log_activity(
        entity_type='lead',
        entity_id=str(instance.id),
        action=action,
        metadata={
            'status': instance.status,
            'lead_score': instance.lead_score,
            'assigned_agent_id': str(instance.assigned_agent_id) if instance.assigned_agent_id else None,
        }
    )
