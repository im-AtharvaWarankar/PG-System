from django.contrib import admin
from .models import Property, Room, Bed


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'city', 'area', 'owner', 'zone', 'status', 'total_beds', 'createdAt')
    list_filter = ('city', 'status', 'gender_allowed', 'zone')
    search_fields = ('name', 'city', 'area', 'address')
    ordering = ('-createdAt',)
    raw_id_fields = ('owner', 'zone')


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ('id', 'room_number', 'property', 'room_type', 'bed_count', 'floor')
    list_filter = ('room_type',)
    search_fields = ('room_number', 'property__name')
    raw_id_fields = ('property',)


@admin.register(Bed)
class BedAdmin(admin.ModelAdmin):
    list_display = ('id', 'bed_number', 'room', 'status', 'monthly_rent', 'move_in_date')
    list_filter = ('status',)
    search_fields = ('bed_number', 'room__room_number', 'room__property__name')
    raw_id_fields = ('room',)
