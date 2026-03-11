from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _
from django.utils import timezone
from datetime import timedelta


class SoftLock(AtomicBaseModel):
    """
    Temporary 10-minute lock on a bed during reservation process.
    Prevents double-booking.
    """
    bed = models.ForeignKey(
        'properties.Bed',
        verbose_name=_('Bed'),
        on_delete=models.CASCADE,
        related_name='soft_locks',
        db_column='bed_id',
    )
    lead = models.ForeignKey(
        'leads.Lead',
        verbose_name=_('Lead'),
        on_delete=models.CASCADE,
        related_name='soft_locks',
        db_column='lead_id',
    )
    expires_at = models.DateTimeField(verbose_name=_('Expires At'), db_column='expires_at')
    is_active = models.BooleanField(verbose_name=_('Is Active'), default=True, db_column='is_active')

    class Meta:
        db_table = 'soft_locks'
        verbose_name_plural = 'soft locks'
        ordering = ['-createdAt']
        indexes = [
            models.Index(fields=['bed', 'is_active']),
            models.Index(fields=['expires_at']),
        ]

    def is_expired(self):
        return timezone.now() > self.expires_at

    def __str__(self):
        return f"SoftLock on Bed {self.bed_id} (expires {self.expires_at})"


class Reservation(AtomicBaseModel):
    STATUS_PENDING = 'pending'
    STATUS_CONFIRMED = 'confirmed'
    STATUS_CANCELLED = 'cancelled'
    STATUS_EXPIRED = 'expired'
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_CONFIRMED, 'Confirmed'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_EXPIRED, 'Expired'),
    ]

    PAYMENT_PENDING = 'pending'
    PAYMENT_PARTIAL = 'partial'
    PAYMENT_PAID = 'paid'
    PAYMENT_FAILED = 'failed'
    PAYMENT_REFUNDED = 'refunded'
    PAYMENT_STATUS_CHOICES = [
        (PAYMENT_PENDING, 'Pending'),
        (PAYMENT_PARTIAL, 'Partial'),
        (PAYMENT_PAID, 'Paid'),
        (PAYMENT_FAILED, 'Failed'),
        (PAYMENT_REFUNDED, 'Refunded'),
    ]

    lead = models.ForeignKey(
        'leads.Lead',
        verbose_name=_('Lead'),
        on_delete=models.PROTECT,
        related_name='reservations',
        db_column='lead_id',
    )
    bed = models.ForeignKey(
        'properties.Bed',
        verbose_name=_('Bed'),
        on_delete=models.PROTECT,
        related_name='reservations',
        db_column='bed_id',
    )
    status = models.CharField(
        verbose_name=_('Status'), max_length=20,
        choices=STATUS_CHOICES, default=STATUS_PENDING, db_column='status',
    )
    payment_status = models.CharField(
        verbose_name=_('Payment Status'), max_length=20,
        choices=PAYMENT_STATUS_CHOICES, default=PAYMENT_PENDING, db_column='payment_status',
    )
    amount = models.DecimalField(
        verbose_name=_('Amount (₹)'), max_digits=10, decimal_places=2,
        null=True, blank=True, db_column='amount',
    )
    move_in_date = models.DateField(
        verbose_name=_('Move-In Date'), null=True, blank=True, db_column='move_in_date'
    )
    notes = models.TextField(verbose_name=_('Notes'), blank=True, db_column='notes')

    class Meta:
        db_table = 'reservations'
        verbose_name_plural = 'reservations'
        ordering = ['-createdAt']

    def __str__(self):
        return f"Reservation {self.id} — {self.lead.name}"


class Booking(AtomicBaseModel):
    STATUS_CONFIRMED = 'confirmed'
    STATUS_ACTIVE = 'active'
    STATUS_CANCELLED = 'cancelled'
    STATUS_COMPLETED = 'completed'
    STATUS_CHOICES = [
        (STATUS_CONFIRMED, 'Confirmed'),
        (STATUS_ACTIVE, 'Active'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_COMPLETED, 'Completed'),
    ]

    PAYMENT_PENDING = 'pending'
    PAYMENT_PAID = 'paid'
    PAYMENT_PARTIAL = 'partial'
    PAYMENT_OVERDUE = 'overdue'
    PAYMENT_STATUS_CHOICES = [
        (PAYMENT_PENDING, 'Pending'),
        (PAYMENT_PAID, 'Paid'),
        (PAYMENT_PARTIAL, 'Partial'),
        (PAYMENT_OVERDUE, 'Overdue'),
    ]

    reservation = models.OneToOneField(
        Reservation,
        verbose_name=_('Reservation'),
        on_delete=models.PROTECT,
        related_name='booking',
        null=True, blank=True,
        db_column='reservation_id',
    )
    lead = models.ForeignKey(
        'leads.Lead',
        verbose_name=_('Lead'),
        on_delete=models.PROTECT,
        related_name='bookings',
        db_column='lead_id',
    )
    bed = models.ForeignKey(
        'properties.Bed',
        verbose_name=_('Bed'),
        on_delete=models.PROTECT,
        related_name='bookings',
        db_column='bed_id',
    )
    property = models.ForeignKey(
        'properties.Property',
        verbose_name=_('Property'),
        on_delete=models.PROTECT,
        related_name='bookings',
        db_column='property_id',
    )
    status = models.CharField(
        verbose_name=_('Status'), max_length=20,
        choices=STATUS_CHOICES, default=STATUS_CONFIRMED, db_column='status',
    )
    move_in_date = models.DateField(verbose_name=_('Move-In Date'), db_column='move_in_date')
    move_out_date = models.DateField(
        verbose_name=_('Move-Out Date'), null=True, blank=True, db_column='move_out_date'
    )
    amount = models.DecimalField(
        verbose_name=_('Monthly Rent (₹)'), max_digits=10, decimal_places=2, db_column='amount'
    )
    security_deposit = models.DecimalField(
        verbose_name=_('Security Deposit (₹)'), max_digits=10, decimal_places=2,
        default=0, db_column='security_deposit',
    )
    payment_status = models.CharField(
        verbose_name=_('Payment Status'), max_length=20,
        choices=PAYMENT_STATUS_CHOICES, default=PAYMENT_PENDING, db_column='payment_status',
    )
    created_by = models.ForeignKey(
        'users.Users',
        verbose_name=_('Created By'),
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_bookings',
        db_column='created_by_id',
    )
    notes = models.TextField(verbose_name=_('Notes'), blank=True, db_column='notes')

    class Meta:
        db_table = 'bookings'
        verbose_name_plural = 'bookings'
        ordering = ['-createdAt']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['payment_status']),
            models.Index(fields=['lead']),
            models.Index(fields=['bed']),
        ]

    def __str__(self):
        return f"Booking {self.id} — {self.lead.name}"
