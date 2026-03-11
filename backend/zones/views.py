from rest_framework.permissions import IsAuthenticated
from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsAdminManagerOrAgent
from .models import Zone
from .serializers import ZoneSerializer
import django_filters


class ZoneFilter(django_filters.FilterSet):
    city = django_filters.CharFilter(lookup_expr='icontains')
    name = django_filters.CharFilter(lookup_expr='icontains')

    class Meta:
        model = Zone
        fields = ('city', 'is_active')


class ZoneViewSet(AtomicViewSet):
    """
    GET    /api/zones/      - list all zones (agents/managers/admins)
    POST   /api/zones/      - create zone (admin/manager)
    GET    /api/zones/{id}/ - get zone details
    PATCH  /api/zones/{id}/ - update zone (admin/manager)
    DELETE /api/zones/{id}/ - delete zone (admin only)
    """
    queryset = Zone.objects.select_related('manager').all()
    serializer_class = ZoneSerializer
    filterset_class = ZoneFilter
    search_fields = ('name', 'city')
    ordering_fields = ('name', 'city', 'createdAt')
    ordering = ('city', 'name')

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]
