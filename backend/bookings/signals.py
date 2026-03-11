from django.db.models.signals import post_save
from django.dispatch import receiver


@receiver(post_save, sender='bookings.Booking')
def log_booking_activity(sender, instance, created, **kwargs):
    """Log booking creation/update in activity log."""
    from activity_log.services import log_activity
    action = 'created' if created else 'updated'
    log_activity(
        entity_type='booking',
        entity_id=str(instance.id),
        action=action,
        metadata={
            'status': instance.status,
            'payment_status': instance.payment_status,
            'amount': str(instance.amount),
            'lead_id': str(instance.lead_id),
            'bed_id': str(instance.bed_id),
        }
    )


@receiver(post_save, sender='bookings.Booking')
def send_booking_notification(sender, instance, created, **kwargs):
    """Send booking confirmation notification."""
    if created:
        from notifications.services import send_notification
        send_notification(
            user_id=str(instance.lead.assigned_agent.user_id) if instance.lead.assigned_agent else None,
            title='New Booking Confirmed',
            message=f"Booking confirmed for {instance.lead.name} at {instance.property.name}.",
            notification_type='booking',
            entity_id=str(instance.id),
        )
