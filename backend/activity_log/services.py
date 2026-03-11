from .models import ActivityLog


def log_activity(entity_type, entity_id, action, metadata=None, performed_by=None):
    """
    Create an ActivityLog entry.

    Args:
        entity_type (str): e.g. 'Lead', 'Booking', 'Visit'
        entity_id (UUID): PK of the entity
        action (str): Human-readable description of the action
        metadata (dict): Optional extra data
        performed_by (User): Optional user who performed the action
    """
    ActivityLog.objects.create(
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        metadata=metadata or {},
        performed_by=performed_by,
    )
