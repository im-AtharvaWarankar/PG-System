from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _


class Owner(AtomicBaseModel):
    user = models.OneToOneField(
        'users.Users',
        verbose_name=_('User'),
        on_delete=models.CASCADE,
        related_name='owner_profile',
        db_column='user_id',
    )
    company_name = models.CharField(
        verbose_name=_('Company Name'), max_length=200, blank=True, db_column='company_name'
    )
    address = models.TextField(verbose_name=_('Address'), blank=True, db_column='address')
    gst_number = models.CharField(
        verbose_name=_('GST Number'), max_length=50, blank=True, db_column='gst_number'
    )
    pan_number = models.CharField(
        verbose_name=_('PAN Number'), max_length=20, blank=True, db_column='pan_number'
    )
    bank_account = models.CharField(
        verbose_name=_('Bank Account'), max_length=30, blank=True, db_column='bank_account'
    )
    bank_name = models.CharField(
        verbose_name=_('Bank Name'), max_length=100, blank=True, db_column='bank_name'
    )
    ifsc_code = models.CharField(
        verbose_name=_('IFSC Code'), max_length=20, blank=True, db_column='ifsc_code'
    )

    class Meta:
        db_table = 'owners'
        verbose_name_plural = 'owners'
        ordering = ['-createdAt']

    def __str__(self):
        return f"Owner: {self.user.full_name}"

    @property
    def name(self):
        return self.user.full_name

    @property
    def phone(self):
        return self.user.phone

    @property
    def email(self):
        return self.user.email
