from rest_framework import serializers
from .models import Lead
from agents.serializers import AgentSerializer
from zones.serializers import ZoneSerializer


class LeadSerializer(serializers.ModelSerializer):
    assigned_agent_name = serializers.CharField(source='assigned_agent.name', read_only=True)
    zone_name = serializers.CharField(source='zone.name', read_only=True)

    class Meta:
        model = Lead
        fields = (
            'id', 'name', 'phone', 'email', 'source', 'status',
            'lead_score', 'assigned_agent', 'assigned_agent_name',
            'zone', 'zone_name', 'preferred_city', 'preferred_area',
            'property_interest', 'budget_min', 'budget_max',
            'gender', 'move_in_date', 'sharing_type',
            'notes', 'last_activity_at', 'followup_at',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'lead_score', 'last_activity_at', 'createdAt', 'updatedAt')


class LeadListSerializer(serializers.ModelSerializer):
    assigned_agent_name = serializers.CharField(source='assigned_agent.name', read_only=True)

    class Meta:
        model = Lead
        fields = (
            'id', 'name', 'phone', 'email', 'source', 'status',
            'lead_score', 'assigned_agent_name',
            'preferred_city', 'preferred_area',
            'last_activity_at', 'followup_at', 'createdAt',
        )


class LeadScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ('id', 'lead_score',)
        read_only_fields = ('id', 'lead_score')
