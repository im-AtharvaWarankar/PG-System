from django.contrib import admin
from .models import Visit


@admin.register(Visit)
class VisitAdmin(admin.ModelAdmin):
    list_display = ('id', 'lead', 'property', 'visit_time', 'status', 'outcome', 'created_by')
    list_filter = ('status', 'outcome')
    search_fields = ('lead__name', 'property__name')
    ordering = ('-visit_time',)
    raw_id_fields = ('lead', 'property', 'created_by')
