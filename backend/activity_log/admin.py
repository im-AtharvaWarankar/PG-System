from django.contrib import admin
from .models import ActivityLog


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ('id', 'entity_type', 'entity_id', 'action', 'performed_by', 'createdAt')
    list_filter = ('entity_type',)
    search_fields = ('action', 'entity_type')
    ordering = ('-createdAt',)
    readonly_fields = ('id', 'entity_type', 'entity_id', 'action', 'performed_by', 'metadata', 'createdAt', 'updatedAt')

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
