from rest_framework import serializers
from .models import Visit


class VisitSerializer(serializers.ModelSerializer):
    lead_name = serializers.CharField(source='lead.name', read_only=True)
    property_name = serializers.CharField(source='property.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)

    class Meta:
        model = Visit
        fields = (
            'id', 'lead', 'lead_name', 'property', 'property_name',
            'visit_time', 'status', 'outcome', 'notes',
            'created_by', 'created_by_name',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt', 'created_by')
