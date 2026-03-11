from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _


class Zone(AtomicBaseModel):
    name = models.CharField(verbose_name=_('Zone Name'), max_length=100, db_column='name')
    city = models.CharField(verbose_name=_('City'), max_length=100, db_column='city')
    area_list = models.JSONField(verbose_name=_('Area List'), default=list, db_column='area_list')
    manager = models.ForeignKey(
        'users.Users',
        verbose_name=_('Manager'),
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='managed_zones',
        db_column='manager_id',
        limit_choices_to={'role': 'manager'},
    )
    is_active = models.BooleanField(verbose_name=_('Is Active'), default=True, db_column='is_active')

    class Meta:
        db_table = 'zones'
        verbose_name_plural = 'zones'
        ordering = ['city', 'name']

    def __str__(self):
        return f"{self.name} - {self.city}"
