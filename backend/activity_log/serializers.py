from rest_framework import serializers
from .models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    performed_by_name = serializers.CharField(source='performed_by.full_name', read_only=True, default=None)

    class Meta:
        model = ActivityLog
        fields = ('id', 'entity_type', 'entity_id', 'action', 'performed_by', 'performed_by_name', 'metadata', 'createdAt')
        read_only_fields = fields
