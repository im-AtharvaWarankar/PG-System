from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsOwnerOrAdmin, IsAdminManagerOrAgent
from .models import Property, Room, Bed
from .serializers import (
    PropertySerializer, PropertyDetailSerializer,
    RoomSerializer, BedSerializer,
)
import django_filters


class PropertyFilter(django_filters.FilterSet):
    city = django_filters.CharFilter(lookup_expr='icontains')
    area = django_filters.CharFilter(lookup_expr='icontains')
    min_rent = django_filters.NumberFilter(field_name='monthly_rent_from', lookup_expr='gte')
    max_rent = django_filters.NumberFilter(field_name='monthly_rent_to', lookup_expr='lte')

    class Meta:
        model = Property
        fields = ('city', 'area', 'gender_allowed', 'status', 'zone', 'owner')


class PropertyViewSet(AtomicViewSet):
    """
    GET    /api/properties/            - list properties (cached 5 min)
    POST   /api/properties/            - create property (admin/manager/owner)
    GET    /api/properties/{id}/       - get property detail
    PATCH  /api/properties/{id}/       - update property (admin/manager/owner)
    DELETE /api/properties/{id}/       - deactivate (admin/manager)
    """
    queryset = Property.objects.select_related('owner', 'zone').prefetch_related('rooms').all()
    serializer_class = PropertySerializer
    filterset_class = PropertyFilter
    search_fields = ('name', 'city', 'area', 'address')
    ordering_fields = ('createdAt', 'name', 'city', 'monthly_rent_from')
    ordering = ('-createdAt',)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PropertyDetailSerializer
        return PropertySerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update'):
            return [IsAuthenticated(), IsOwnerOrAdmin()]
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Property.objects.none()
        # Owners only see their own properties
        if getattr(user, 'role', None) == 'owner':
            try:
                return Property.objects.filter(owner__user=user)
            except Exception:
                return Property.objects.none()
        return super().get_queryset()

    @method_decorator(cache_page(60 * 5))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)


class RoomViewSet(AtomicViewSet):
    """
    GET    /api/properties/{property_id}/rooms/
    POST   /api/properties/{property_id}/rooms/
    GET    /api/properties/{property_id}/rooms/{id}/
    PATCH  /api/properties/{property_id}/rooms/{id}/
    DELETE /api/properties/{property_id}/rooms/{id}/
    """
    serializer_class = RoomSerializer
    ordering = ('floor', 'room_number')

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsOwnerOrAdmin()]
        return [IsAuthenticated()]

    def get_queryset(self):
        property_id = self.kwargs.get('property_pk')
        qs = Room.objects.prefetch_related('beds').filter(property_id=property_id)
        user = self.request.user
        if getattr(user, 'role', None) == 'owner':
            qs = qs.filter(property__owner__user=user)
        return qs

    def perform_create(self, serializer):
        property_id = self.kwargs.get('property_pk')
        prop = Property.objects.get(id=property_id)
        serializer.save(property=prop)


class BedViewSet(AtomicViewSet):
    """
    GET    /api/properties/{property_id}/rooms/{room_id}/beds/
    POST   /api/properties/{property_id}/rooms/{room_id}/beds/
    GET    /api/properties/{property_id}/rooms/{room_id}/beds/{id}/
    PATCH  /api/properties/{property_id}/rooms/{room_id}/beds/{id}/
    """
    serializer_class = BedSerializer
    ordering = ('bed_number',)

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsOwnerOrAdmin()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]

    def get_queryset(self):
        room_id = self.kwargs.get('room_pk')
        return Bed.objects.filter(room_id=room_id)

    def perform_create(self, serializer):
        room_id = self.kwargs.get('room_pk')
        room = Room.objects.get(id=room_id)
        serializer.save(room=room)
