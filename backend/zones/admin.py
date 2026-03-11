from django.contrib import admin
from .models import Zone


@admin.register(Zone)
class ZoneAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'city', 'manager', 'is_active', 'createdAt')
    list_filter = ('city', 'is_active')
    search_fields = ('name', 'city')
    ordering = ('city', 'name')
