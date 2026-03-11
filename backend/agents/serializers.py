from rest_framework import serializers
from .models import Agent
from users.serializers import UsersSerializer
from zones.serializers import ZoneSerializer


class AgentSerializer(serializers.ModelSerializer):
    name = serializers.ReadOnlyField()
    phone = serializers.ReadOnlyField()
    email = serializers.ReadOnlyField()
    zone_name = serializers.CharField(source='zone.name', read_only=True)

    class Meta:
        model = Agent
        fields = (
            'id', 'user', 'name', 'phone', 'email',
            'zone', 'zone_name', 'employee_id',
            'is_active', 'target_leads_per_month',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')


class AgentDetailSerializer(AgentSerializer):
    user = UsersSerializer(read_only=True)
    zone = ZoneSerializer(read_only=True)

    class Meta(AgentSerializer.Meta):
        pass
