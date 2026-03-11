from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _
from django.utils import timezone


class Lead(AtomicBaseModel):
    # Source choices
    SOURCE_WEBSITE = 'website'
    SOURCE_REFERRAL = 'referral'
    SOURCE_SOCIAL = 'social_media'
    SOURCE_WALK_IN = 'walk_in'
    SOURCE_PHONE = 'phone'
    SOURCE_WHATSAPP = 'whatsapp'
    SOURCE_PORTAL = 'portal'
    SOURCE_CHOICES = [
        (SOURCE_WEBSITE, 'Website'),
        (SOURCE_REFERRAL, 'Referral'),
        (SOURCE_SOCIAL, 'Social Media'),
        (SOURCE_WALK_IN, 'Walk In'),
        (SOURCE_PHONE, 'Phone'),
        (SOURCE_WHATSAPP, 'WhatsApp'),
        (SOURCE_PORTAL, 'Portal'),
    ]

    # Status choices
    STATUS_NEW = 'new'
    STATUS_CONTACTED = 'contacted'
    STATUS_VISIT_SCHEDULED = 'visit_scheduled'
    STATUS_VISIT_DONE = 'visit_done'
    STATUS_NEGOTIATION = 'negotiation'
    STATUS_CONVERTED = 'converted'
    STATUS_LOST = 'lost'
    STATUS_CHOICES = [
        (STATUS_NEW, 'New'),
        (STATUS_CONTACTED, 'Contacted'),
        (STATUS_VISIT_SCHEDULED, 'Visit Scheduled'),
        (STATUS_VISIT_DONE, 'Visit Done'),
        (STATUS_NEGOTIATION, 'Negotiation'),
        (STATUS_CONVERTED, 'Converted'),
        (STATUS_LOST, 'Lost'),
    ]

    # Gender preference
    GENDER_MALE = 'male'
    GENDER_FEMALE = 'female'
    GENDER_ANY = 'any'
    GENDER_CHOICES = [
        (GENDER_MALE, 'Male'),
        (GENDER_FEMALE, 'Female'),
        (GENDER_ANY, 'Any'),
    ]

    name = models.CharField(verbose_name=_('Name'), max_length=200, db_column='name')
    phone = models.CharField(verbose_name=_('Phone'), max_length=20, db_column='phone')
    email = models.EmailField(verbose_name=_('Email'), max_length=150, blank=True, db_column='email')
    source = models.CharField(
        verbose_name=_('Source'), max_length=20,
        choices=SOURCE_CHOICES, default=SOURCE_WEBSITE, db_column='source',
    )
    status = models.CharField(
        verbose_name=_('Status'), max_length=30,
        choices=STATUS_CHOICES, default=STATUS_NEW, db_column='status',
    )
    lead_score = models.IntegerField(verbose_name=_('Lead Score'), default=0, db_column='lead_score')
    assigned_agent = models.ForeignKey(
        'agents.Agent',
        verbose_name=_('Assigned Agent'),
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='leads',
        db_column='assigned_agent_id',
    )
    zone = models.ForeignKey(
        'zones.Zone',
        verbose_name=_('Zone'),
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='leads',
        db_column='zone_id',
    )
    preferred_city = models.CharField(
        verbose_name=_('Preferred City'), max_length=100, blank=True, db_column='preferred_city'
    )
    preferred_area = models.CharField(
        verbose_name=_('Preferred Area'), max_length=100, blank=True, db_column='preferred_area'
    )
    property_interest = models.ForeignKey(
        'properties.Property',
        verbose_name=_('Property Interest'),
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='interested_leads',
        db_column='property_interest_id',
    )
    budget_min = models.IntegerField(verbose_name=_('Budget Min (₹)'), null=True, blank=True, db_column='budget_min')
    budget_max = models.IntegerField(verbose_name=_('Budget Max (₹)'), null=True, blank=True, db_column='budget_max')
    gender = models.CharField(
        verbose_name=_('Customer Gender'), max_length=10,
        choices=GENDER_CHOICES, default=GENDER_ANY, db_column='gender',
    )
    move_in_date = models.DateField(
        verbose_name=_('Expected Move-In'), null=True, blank=True, db_column='move_in_date'
    )
    sharing_type = models.IntegerField(
        verbose_name=_('Sharing Type (beds)'), null=True, blank=True, db_column='sharing_type'
    )
    notes = models.TextField(verbose_name=_('Notes'), blank=True, db_column='notes')
    last_activity_at = models.DateTimeField(
        verbose_name=_('Last Activity'), default=timezone.now, db_column='last_activity_at'
    )
    followup_at = models.DateTimeField(
        verbose_name=_('Follow Up At'), null=True, blank=True, db_column='followup_at'
    )

    class Meta:
        db_table = 'leads'
        verbose_name_plural = 'leads'
        ordering = ['-createdAt']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['assigned_agent']),
            models.Index(fields=['zone']),
            models.Index(fields=['lead_score']),
            models.Index(fields=['last_activity_at']),
        ]

    def __str__(self):
        return f"{self.name} ({self.phone}) — {self.status}"

    def recalculate_score(self):
        """Recalculate lead score based on activity."""
        score = 0
        score += self.visits.filter(status='done').count() * 20
        score += self.conversations.count() * 5
        if self.status == self.STATUS_NEGOTIATION:
            score += 30
        if self.status == self.STATUS_VISIT_DONE:
            score += 15
        if self.move_in_date:
            score += 10
        if self.budget_min or self.budget_max:
            score += 5
        self.lead_score = min(score, 100)
        self.save(update_fields=['lead_score'])
