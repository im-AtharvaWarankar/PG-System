from django.db import models
from atomicloops.models import AtomicBaseModel
from django.utils.translation import gettext_lazy as _


class Property(AtomicBaseModel):
    GENDER_MALE = 'male'
    GENDER_FEMALE = 'female'
    GENDER_ANY = 'any'
    GENDER_CHOICES = [
        (GENDER_MALE, 'Male Only'),
        (GENDER_FEMALE, 'Female Only'),
        (GENDER_ANY, 'Any Gender'),
    ]

    STATUS_ACTIVE = 'active'
    STATUS_INACTIVE = 'inactive'
    STATUS_CHOICES = [
        (STATUS_ACTIVE, 'Active'),
        (STATUS_INACTIVE, 'Inactive'),
    ]

    owner = models.ForeignKey(
        'owners.Owner',
        verbose_name=_('Owner'),
        on_delete=models.PROTECT,
        related_name='properties',
        db_column='owner_id',
    )
    zone = models.ForeignKey(
        'zones.Zone',
        verbose_name=_('Zone'),
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='properties',
        db_column='zone_id',
    )
    name = models.CharField(verbose_name=_('Property Name'), max_length=200, db_column='name')
    city = models.CharField(verbose_name=_('City'), max_length=100, db_column='city')
    area = models.CharField(verbose_name=_('Area'), max_length=100, db_column='area')
    address = models.TextField(verbose_name=_('Full Address'), db_column='address')
    latitude = models.DecimalField(
        verbose_name=_('Latitude'), max_digits=9, decimal_places=6,
        null=True, blank=True, db_column='latitude',
    )
    longitude = models.DecimalField(
        verbose_name=_('Longitude'), max_digits=9, decimal_places=6,
        null=True, blank=True, db_column='longitude',
    )
    gender_allowed = models.CharField(
        verbose_name=_('Gender Allowed'), max_length=10,
        choices=GENDER_CHOICES, default=GENDER_ANY, db_column='gender_allowed',
    )
    amenities = models.JSONField(verbose_name=_('Amenities'), default=list, db_column='amenities')
    photos = models.JSONField(verbose_name=_('Photos'), default=list, db_column='photos')
    total_rooms = models.IntegerField(verbose_name=_('Total Rooms'), default=0, db_column='total_rooms')
    total_beds = models.IntegerField(verbose_name=_('Total Beds'), default=0, db_column='total_beds')
    status = models.CharField(
        verbose_name=_('Status'), max_length=20,
        choices=STATUS_CHOICES, default=STATUS_ACTIVE, db_column='status',
    )
    description = models.TextField(verbose_name=_('Description'), blank=True, db_column='description')
    monthly_rent_from = models.DecimalField(
        verbose_name=_('Rent From (₹)'), max_digits=10, decimal_places=2,
        null=True, blank=True, db_column='monthly_rent_from',
    )
    monthly_rent_to = models.DecimalField(
        verbose_name=_('Rent To (₹)'), max_digits=10, decimal_places=2,
        null=True, blank=True, db_column='monthly_rent_to',
    )

    class Meta:
        db_table = 'properties'
        verbose_name_plural = 'properties'
        ordering = ['-createdAt']
        indexes = [
            models.Index(fields=['city', 'area']),
            models.Index(fields=['status']),
            models.Index(fields=['gender_allowed']),
            models.Index(fields=['zone']),
        ]

    def __str__(self):
        return f"{self.name} — {self.city}, {self.area}"


class Room(AtomicBaseModel):
    SINGLE = 'single'
    DOUBLE = 'double'
    TRIPLE = 'triple'
    DORMITORY = 'dormitory'
    ROOM_TYPE_CHOICES = [
        (SINGLE, 'Single'),
        (DOUBLE, 'Double'),
        (TRIPLE, 'Triple'),
        (DORMITORY, 'Dormitory'),
    ]

    property = models.ForeignKey(
        Property,
        verbose_name=_('Property'),
        on_delete=models.CASCADE,
        related_name='rooms',
        db_column='property_id',
    )
    room_number = models.CharField(verbose_name=_('Room Number'), max_length=20, db_column='room_number')
    room_type = models.CharField(
        verbose_name=_('Room Type'), max_length=20,
        choices=ROOM_TYPE_CHOICES, default=SINGLE, db_column='room_type',
    )
    bed_count = models.IntegerField(verbose_name=_('Bed Count'), default=1, db_column='bed_count')
    floor = models.IntegerField(verbose_name=_('Floor'), default=0, db_column='floor')
    amenities = models.JSONField(verbose_name=_('Room Amenities'), default=list, db_column='amenities')
    photos = models.JSONField(verbose_name=_('Room Photos'), default=list, db_column='photos')
    monthly_rent = models.DecimalField(
        verbose_name=_('Monthly Rent (₹)'), max_digits=10, decimal_places=2,
        null=True, blank=True, db_column='monthly_rent',
    )

    class Meta:
        db_table = 'rooms'
        verbose_name_plural = 'rooms'
        unique_together = ('property', 'room_number')
        ordering = ['floor', 'room_number']

    def __str__(self):
        return f"Room {self.room_number} — {self.property.name}"


class Bed(AtomicBaseModel):
    VACANT = 'vacant'
    RESERVED = 'reserved'
    BOOKED = 'booked'
    MAINTENANCE = 'maintenance'
    STATUS_CHOICES = [
        (VACANT, 'Vacant'),
        (RESERVED, 'Reserved'),
        (BOOKED, 'Booked'),
        (MAINTENANCE, 'Maintenance'),
    ]

    room = models.ForeignKey(
        Room,
        verbose_name=_('Room'),
        on_delete=models.CASCADE,
        related_name='beds',
        db_column='room_id',
    )
    bed_number = models.CharField(verbose_name=_('Bed Number'), max_length=20, db_column='bed_number')
    status = models.CharField(
        verbose_name=_('Status'), max_length=20,
        choices=STATUS_CHOICES, default=VACANT, db_column='status',
    )
    move_in_date = models.DateField(
        verbose_name=_('Move In Date'), null=True, blank=True, db_column='move_in_date'
    )
    monthly_rent = models.DecimalField(
        verbose_name=_('Monthly Rent (₹)'), max_digits=10, decimal_places=2,
        null=True, blank=True, db_column='monthly_rent',
    )

    class Meta:
        db_table = 'beds'
        verbose_name_plural = 'beds'
        unique_together = ('room', 'bed_number')
        ordering = ['bed_number']
        indexes = [
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f"Bed {self.bed_number} — {self.room}"

    @property
    def property(self):
        return self.room.property

    @property
    def property_id(self):
        return self.room.property_id
