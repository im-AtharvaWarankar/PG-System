from src.celery import app
from django.utils import timezone


@app.task
def clear_expired_soft_locks():
    """Clear expired soft locks and mark beds as vacant again."""
    from bookings.models import SoftLock
    from properties.models import Bed

    expired_locks = SoftLock.objects.filter(
        expires_at__lt=timezone.now(),
        is_active=True,
    ).select_related('bed')

    count = 0
    for lock in expired_locks:
        # Only release if no confirmed reservation exists
        from bookings.models import Reservation
        has_confirmed = Reservation.objects.filter(
            bed=lock.bed, status='confirmed'
        ).exists()
        if not has_confirmed:
            lock.bed.status = 'vacant'
            lock.bed.save(update_fields=['status'])
        lock.is_active = False
        lock.save(update_fields=['is_active'])
        count += 1

    return f"Cleared {count} expired soft locks"


@app.task
def booking_notifications():
    """Send notifications for upcoming bookings (move-in tomorrow)."""
    from bookings.models import Booking
    from utils.email import send_email
    tomorrow = timezone.now().date() + timezone.timedelta(days=1)

    bookings = Booking.objects.filter(
        move_in_date=tomorrow,
        status='confirmed',
    ).select_related('lead', 'property', 'bed')

    count = 0
    for booking in bookings:
        if booking.lead.email:
            send_email(
                receiver=booking.lead.email,
                subject="Move-In Tomorrow - Gharpayy",
                message=f"""
                    <p>Dear {booking.lead.name},</p>
                    <p>Reminder: Your move-in is scheduled for <strong>tomorrow</strong>.</p>
                    <p>Property: {booking.property.name}</p>
                    <p>Address: {booking.property.address}</p>
                    <p>Bed: {booking.bed.bed_number}</p>
                    <br>
                    <p>— Team Gharpayy</p>
                """,
            )
            count += 1
    return f"Sent {count} booking notifications"
