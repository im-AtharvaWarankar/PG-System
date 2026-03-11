from django.utils import timezone
from datetime import timedelta
from django.db import transaction

SOFT_LOCK_DURATION_MINUTES = 10


def create_reservation_lock(lead, bed):
    """
    Creates a 10-minute soft lock on a bed.
    Prevents double-booking during payment processing.
    Returns (soft_lock, error_message).
    """
    from bookings.models import SoftLock
    from properties.models import Bed

    # Check if bed is available
    if bed.status != Bed.VACANT:
        return None, f"Bed is not available (status: {bed.status})"

    # Check for active unexpired soft lock
    active_lock = SoftLock.objects.filter(
        bed=bed,
        is_active=True,
        expires_at__gt=timezone.now(),
    ).exclude(lead=lead).first()

    if active_lock:
        remaining = (active_lock.expires_at - timezone.now()).seconds // 60
        return None, f"Bed is currently locked for {remaining} more minute(s)."

    with transaction.atomic():
        # Expire any old locks for this lead+bed combo
        SoftLock.objects.filter(bed=bed, lead=lead).update(is_active=False)

        # Mark bed as reserved
        bed.status = Bed.RESERVED
        bed.save(update_fields=['status'])

        soft_lock = SoftLock.objects.create(
            bed=bed,
            lead=lead,
            expires_at=timezone.now() + timedelta(minutes=SOFT_LOCK_DURATION_MINUTES),
        )

    return soft_lock, None


def confirm_reservation(reservation):
    """
    Confirms a reservation, creates a Booking and marks bed as BOOKED.
    Returns (booking, error_message).
    """
    from bookings.models import Booking, SoftLock
    from properties.models import Bed
    from leads.models import Lead

    if reservation.status == 'confirmed':
        return None, "Reservation is already confirmed."

    with transaction.atomic():
        bed = reservation.bed

        # Release soft lock
        SoftLock.objects.filter(bed=bed, lead=reservation.lead, is_active=True).update(is_active=False)

        # Mark bed as booked
        bed.status = Bed.BOOKED
        bed.move_in_date = reservation.move_in_date
        bed.save(update_fields=['status', 'move_in_date'])

        # Update reservation
        reservation.status = 'confirmed'
        reservation.save(update_fields=['status'])

        # Create booking
        booking = Booking.objects.create(
            reservation=reservation,
            lead=reservation.lead,
            bed=bed,
            property=bed.room.property,
            move_in_date=reservation.move_in_date or timezone.now().date(),
            amount=reservation.amount or bed.monthly_rent or 0,
            created_by=None,
        )

        # Update lead status
        lead = reservation.lead
        lead.status = Lead.STATUS_CONVERTED
        lead.save(update_fields=['status'])

    return booking, None
