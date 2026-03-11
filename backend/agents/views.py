from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsAdminManagerOrAgent
from .models import Agent
from .serializers import AgentSerializer, AgentDetailSerializer
import django_filters


class AgentFilter(django_filters.FilterSet):
    zone = django_filters.UUIDFilter(field_name='zone__id')

    class Meta:
        model = Agent
        fields = ('zone', 'is_active')


class AgentViewSet(AtomicViewSet):
    """
    GET    /api/agents/          - list agents (admin/manager)
    POST   /api/agents/          - create agent (admin/manager)
    GET    /api/agents/{id}/     - get agent detail
    PATCH  /api/agents/{id}/     - update agent (admin/manager)
    DELETE /api/agents/{id}/     - deactivate agent (admin only)
    """
    queryset = Agent.objects.select_related('user', 'zone').all()
    serializer_class = AgentSerializer
    filterset_class = AgentFilter
    search_fields = ('user__full_name', 'user__email', 'user__phone', 'employee_id')
    ordering_fields = ('createdAt', 'user__full_name')
    ordering = ('-createdAt',)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return AgentDetailSerializer
        return AgentSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]

    def get_queryset(self):
        user = self.request.user
        # Agents can only view themselves
        if getattr(user, 'role', None) == 'agent':
            return Agent.objects.filter(user=user)
        return super().get_queryset()

    @action(detail=False, methods=['get'], url_path='my-profile', permission_classes=[IsAuthenticated])
    def my_profile(self, request):
        """GET /api/agents/my-profile/ - get current agent's profile."""
        try:
            agent = Agent.objects.select_related('user', 'zone').get(user=request.user)
            serializer = AgentDetailSerializer(agent, context={'request': request})
            return Response(serializer.data)
        except Agent.DoesNotExist:
            return Response({'detail': 'Agent profile not found.'}, status=404)
