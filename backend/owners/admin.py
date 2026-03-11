from django.contrib import admin
from .models import Owner


@admin.register(Owner)
class OwnerAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'company_name', 'gst_number', 'createdAt')
    search_fields = ('user__full_name', 'user__email', 'company_name')
    ordering = ('-createdAt',)
    raw_id_fields = ('user',)
