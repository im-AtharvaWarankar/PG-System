from django.contrib import admin
from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'title', 'notification_type', 'is_read', 'createdAt')
    list_filter = ('notification_type', 'is_read')
    search_fields = ('title', 'message', 'user__email')
    ordering = ('-createdAt',)
    raw_id_fields = ('user',)
