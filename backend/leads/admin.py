from django.contrib import admin
from .models import Lead


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'name', 'phone', 'email', 'status', 'source',
        'lead_score', 'assigned_agent', 'zone', 'createdAt',
    )
    list_filter = ('status', 'source', 'zone', 'gender')
    search_fields = ('name', 'phone', 'email', 'preferred_city')
    ordering = ('-createdAt',)
    raw_id_fields = ('assigned_agent', 'zone', 'property_interest')
    readonly_fields = ('lead_score', 'last_activity_at')
