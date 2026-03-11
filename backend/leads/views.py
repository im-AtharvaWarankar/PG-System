from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
import django_filters
from django.utils import timezone

from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsAdminManagerOrAgent
from .models import Lead
from .serializers import LeadSerializer, LeadListSerializer
from .services import route_lead_to_zone


class LeadFilter(django_filters.FilterSet):
    status = django_filters.ChoiceFilter(choices=Lead.STATUS_CHOICES)
    source = django_filters.ChoiceFilter(choices=Lead.SOURCE_CHOICES)
    assigned_agent = django_filters.UUIDFilter(field_name='assigned_agent__id')
    zone = django_filters.UUIDFilter(field_name='zone__id')
    min_score = django_filters.NumberFilter(field_name='lead_score', lookup_expr='gte')
    max_score = django_filters.NumberFilter(field_name='lead_score', lookup_expr='lte')

    class Meta:
        model = Lead
        fields = ('status', 'source', 'assigned_agent', 'zone', 'gender')


class LeadViewSet(AtomicViewSet):
    """
    GET    /api/leads/                   - list leads
    POST   /api/leads/                   - create lead
    GET    /api/leads/{id}/              - get lead detail
    PATCH  /api/leads/{id}/              - update lead
    DELETE /api/leads/{id}/              - delete lead
    POST   /api/leads/{id}/route/        - auto-assign to agent
    POST   /api/leads/{id}/recalculate-score/ - update lead score
    """
    queryset = Lead.objects.select_related('assigned_agent__user', 'zone', 'property_interest').all()
    serializer_class = LeadSerializer
    filterset_class = LeadFilter
    search_fields = ('name', 'phone', 'email', 'preferred_city', 'preferred_area')
    ordering_fields = ('createdAt', 'last_activity_at', 'lead_score', 'status')
    ordering = ('-createdAt',)

    def get_serializer_class(self):
        if self.action == 'list':
            return LeadListSerializer
        return LeadSerializer

    def get_permissions(self):
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'role', None) == 'agent':
            # Agents see only their assigned leads
            from agents.models import Agent
            try:
                agent = Agent.objects.get(user=user)
                return Lead.objects.filter(assigned_agent=agent)
            except Agent.DoesNotExist:
                return Lead.objects.none()
        return super().get_queryset()

    def perform_create(self, serializer):
        lead = serializer.save()
        # Auto-route lead on creation
        route_lead_to_zone(lead)

    def perform_update(self, serializer):
        lead = serializer.save(last_activity_at=timezone.now())
        lead.recalculate_score()

    @action(detail=True, methods=['post'], url_path='route')
    def route(self, request, pk=None):
        """POST /api/leads/{id}/route/ - route lead to zone/agent."""
        lead = self.get_object()
        agent = route_lead_to_zone(lead)
        if agent:
            return Response({'detail': f'Lead assigned to agent: {agent.name}', 'agent_id': str(agent.id)})
        return Response({'detail': 'No suitable agent found for routing.'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='recalculate-score')
    def recalculate_score(self, request, pk=None):
        """POST /api/leads/{id}/recalculate-score/ - update lead score."""
        lead = self.get_object()
        lead.recalculate_score()
        return Response({'lead_score': lead.lead_score})
