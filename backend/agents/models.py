from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _


class Agent(AtomicBaseModel):
    user = models.OneToOneField(
        'users.Users',
        verbose_name=_('User'),
        on_delete=models.CASCADE,
        related_name='agent_profile',
        db_column='user_id',
    )
    zone = models.ForeignKey(
        'zones.Zone',
        verbose_name=_('Zone'),
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='agents',
        db_column='zone_id',
    )
    employee_id = models.CharField(
        verbose_name=_('Employee ID'), max_length=50, blank=True, db_column='employee_id'
    )
    is_active = models.BooleanField(verbose_name=_('Is Active'), default=True, db_column='is_active')
    target_leads_per_month = models.IntegerField(
        verbose_name=_('Monthly Lead Target'), default=0, db_column='target_leads_per_month'
    )

    class Meta:
        db_table = 'agents'
        verbose_name_plural = 'agents'
        ordering = ['-createdAt']

    def __str__(self):
        return f"Agent: {self.user.full_name}"

    @property
    def name(self):
        return self.user.full_name

    @property
    def phone(self):
        return self.user.phone

    @property
    def email(self):
        return self.user.email
