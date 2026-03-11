from django.contrib import admin
from .models import Agent


@admin.register(Agent)
class AgentAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'zone', 'employee_id', 'is_active', 'createdAt')
    list_filter = ('zone', 'is_active')
    search_fields = ('user__full_name', 'user__email', 'employee_id')
    ordering = ('-createdAt',)
    raw_id_fields = ('user', 'zone')
