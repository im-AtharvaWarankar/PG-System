from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsAdminUser, IsOwnerOrAdmin
from .models import Owner
from .serializers import OwnerSerializer, OwnerDetailSerializer
import django_filters


class OwnerFilter(django_filters.FilterSet):
    class Meta:
        model = Owner
        fields = ('user__is_active',)


class OwnerViewSet(AtomicViewSet):
    """
    GET    /api/owners/          - list owners (admin/manager)
    POST   /api/owners/          - create owner (admin only)
    GET    /api/owners/{id}/     - get owner detail
    PATCH  /api/owners/{id}/     - update owner (admin or self)
    DELETE /api/owners/{id}/     - deactivate owner (admin only)
    """
    queryset = Owner.objects.select_related('user').all()
    serializer_class = OwnerSerializer
    filterset_class = OwnerFilter
    search_fields = ('user__full_name', 'user__email', 'company_name')
    ordering_fields = ('createdAt', 'user__full_name')
    ordering = ('-createdAt',)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return OwnerDetailSerializer
        return OwnerSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [IsAuthenticated(), IsAdminUser()]
        if self.action in ('update', 'partial_update'):
            return [IsAuthenticated(), IsOwnerOrAdmin()]
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminUser()]
        return [IsAuthenticated(), IsAdminOrManager()]

    def get_queryset(self):
        user = self.request.user
        # Owners can only view their own profile
        if getattr(user, 'role', None) == 'owner':
            return Owner.objects.filter(user=user)
        return super().get_queryset()

    @action(detail=False, methods=['get'], url_path='my-profile', permission_classes=[IsAuthenticated])
    def my_profile(self, request):
        """GET /api/owners/my-profile/"""
        try:
            owner = Owner.objects.select_related('user').get(user=request.user)
            serializer = OwnerDetailSerializer(owner, context={'request': request})
            return Response(serializer.data)
        except Owner.DoesNotExist:
            return Response({'detail': 'Owner profile not found.'}, status=404)
