# -*- coding: utf-8 -*-
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Users


@admin.register(Users)
class UsersAdmin(BaseUserAdmin):
    list_display = ('id', 'email', 'full_name', 'phone', 'role', 'is_active', 'is_staff', 'createdAt')
    list_filter = ('role', 'is_active', 'is_staff', 'is_superuser', 'createdAt')
    search_fields = ('email', 'full_name', 'phone')
    ordering = ('-createdAt',)
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('full_name', 'phone')}),
        ('Role & Permissions', {'fields': ('role', 'is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'full_name', 'phone', 'role', 'password1', 'password2'),
        }),
    )
    filter_horizontal = ('groups', 'user_permissions')

