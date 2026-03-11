from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager
from .models import ActivityLog
from .serializers import ActivityLogSerializer


class ActivityLogViewSet(AtomicViewSet):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAdminOrManager]
    http_method_names = ['get', 'head', 'options']

    def get_queryset(self):
        qs = ActivityLog.objects.select_related('performed_by').all()
        entity_type = self.request.query_params.get('entity_type')
        entity_id = self.request.query_params.get('entity_id')
        if entity_type:
            qs = qs.filter(entity_type=entity_type)
        if entity_id:
            qs = qs.filter(entity_id=entity_id)
        return qs
