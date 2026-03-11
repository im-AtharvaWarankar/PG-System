from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _


class Visit(AtomicBaseModel):
    STATUS_SCHEDULED = 'scheduled'
    STATUS_COMPLETED = 'done'
    STATUS_CANCELLED = 'cancelled'
    STATUS_NO_SHOW = 'no_show'
    STATUS_CHOICES = [
        (STATUS_SCHEDULED, 'Scheduled'),
        (STATUS_COMPLETED, 'Done'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_NO_SHOW, 'No Show'),
    ]

    OUTCOME_INTERESTED = 'interested'
    OUTCOME_NOT_INTERESTED = 'not_interested'
    OUTCOME_BOOKED = 'booked'
    OUTCOME_FOLLOW_UP = 'follow_up'
    OUTCOME_CHOICES = [
        (OUTCOME_INTERESTED, 'Interested'),
        (OUTCOME_NOT_INTERESTED, 'Not Interested'),
        (OUTCOME_BOOKED, 'Booked'),
        (OUTCOME_FOLLOW_UP, 'Follow Up'),
    ]

    lead = models.ForeignKey(
        'leads.Lead',
        verbose_name=_('Lead'),
        on_delete=models.CASCADE,
        related_name='visits',
        db_column='lead_id',
    )
    property = models.ForeignKey(
        'properties.Property',
        verbose_name=_('Property'),
        on_delete=models.CASCADE,
        related_name='visits',
        db_column='property_id',
    )
    visit_time = models.DateTimeField(verbose_name=_('Visit Time'), db_column='visit_time')
    status = models.CharField(
        verbose_name=_('Status'), max_length=20,
        choices=STATUS_CHOICES, default=STATUS_SCHEDULED, db_column='status',
    )
    outcome = models.CharField(
        verbose_name=_('Outcome'), max_length=30,
        choices=OUTCOME_CHOICES, null=True, blank=True, db_column='outcome',
    )
    created_by = models.ForeignKey(
        'users.Users',
        verbose_name=_('Created By'),
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_visits',
        db_column='created_by_id',
    )
    notes = models.TextField(verbose_name=_('Notes'), blank=True, db_column='notes')

    class Meta:
        db_table = 'visits'
        verbose_name_plural = 'visits'
        ordering = ['-visit_time']
        indexes = [
            models.Index(fields=['lead']),
            models.Index(fields=['status']),
            models.Index(fields=['visit_time']),
        ]

    def __str__(self):
        return f"Visit {self.id} — {self.lead.name} @ {self.property.name}"
