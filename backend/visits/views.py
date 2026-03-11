from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import action
import django_filters

from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsAdminManagerOrAgent
from .models import Visit


class VisitFilter(django_filters.FilterSet):
    lead = django_filters.UUIDFilter(field_name='lead__id')
    property = django_filters.UUIDFilter(field_name='property__id')

    class Meta:
        model = Visit
        fields = ('status', 'outcome', 'lead', 'property')


class VisitViewSet(AtomicViewSet):
    """
    GET    /api/visits/          - list visits
    POST   /api/visits/          - create visit
    GET    /api/visits/{id}/     - get visit detail
    PATCH  /api/visits/{id}/     - update visit
    DELETE /api/visits/{id}/     - delete visit (admin only)
    """
    queryset = Visit.objects.select_related('lead', 'property', 'created_by').all()
    filterset_class = VisitFilter
    search_fields = ('lead__name', 'lead__phone', 'property__name')
    ordering_fields = ('visit_time', 'createdAt', 'status')
    ordering = ('-visit_time',)

    def get_permissions(self):
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]

    def get_queryset(self):
        from visits.serializers import VisitSerializer
        user = self.request.user
        qs = super().get_queryset()
        if getattr(user, 'role', None) == 'agent':
            from agents.models import Agent
            try:
                agent = Agent.objects.get(user=user)
                qs = qs.filter(lead__assigned_agent=agent)
            except Agent.DoesNotExist:
                return Visit.objects.none()
        return qs

    def get_serializer_class(self):
        from visits.serializers import VisitSerializer
        return VisitSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def perform_update(self, serializer):
        visit = serializer.save()
        # Update lead status when visit is done
        if visit.status == Visit.STATUS_COMPLETED:
            lead = visit.lead
            if lead.status in (lead.STATUS_NEW, lead.STATUS_CONTACTED, lead.STATUS_VISIT_SCHEDULED):
                lead.status = lead.STATUS_VISIT_DONE
                from django.utils import timezone
                lead.last_activity_at = timezone.now()
                lead.save(update_fields=['status', 'last_activity_at'])
                lead.recalculate_score()
