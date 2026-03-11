from rest_framework import serializers
from .models import Zone


class ZoneSerializer(serializers.ModelSerializer):
    manager_name = serializers.CharField(source='manager.full_name', read_only=True)

    class Meta:
        model = Zone
        fields = ('id', 'name', 'city', 'area_list', 'manager', 'manager_name', 'is_active', 'createdAt', 'updatedAt')
        read_only_fields = ('id', 'createdAt', 'updatedAt')
