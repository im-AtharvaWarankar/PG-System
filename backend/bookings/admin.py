from django.contrib import admin
from .models import SoftLock, Reservation, Booking


@admin.register(SoftLock)
class SoftLockAdmin(admin.ModelAdmin):
    list_display = ('id', 'bed', 'lead', 'expires_at', 'is_active', 'createdAt')
    list_filter = ('is_active',)
    ordering = ('-createdAt',)
    raw_id_fields = ('bed', 'lead')


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ('id', 'lead', 'bed', 'status', 'payment_status', 'amount', 'move_in_date', 'createdAt')
    list_filter = ('status', 'payment_status')
    search_fields = ('lead__name', 'lead__phone')
    ordering = ('-createdAt',)
    raw_id_fields = ('lead', 'bed')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'lead', 'property', 'bed', 'status',
        'move_in_date', 'amount', 'payment_status', 'createdAt',
    )
    list_filter = ('status', 'payment_status')
    search_fields = ('lead__name', 'lead__phone', 'property__name')
    ordering = ('-createdAt',)
    raw_id_fields = ('lead', 'bed', 'property', 'reservation', 'created_by')
