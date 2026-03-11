from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
import django_filters

from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminOrManager, IsAdminManagerOrAgent
from .models import SoftLock, Reservation, Booking
from .serializers import SoftLockSerializer, ReservationSerializer, BookingSerializer
from .services import create_reservation_lock, confirm_reservation


class ReservationFilter(django_filters.FilterSet):
    lead = django_filters.UUIDFilter(field_name='lead__id')
    bed = django_filters.UUIDFilter(field_name='bed__id')

    class Meta:
        model = Reservation
        fields = ('status', 'payment_status', 'lead', 'bed')


class BookingFilter(django_filters.FilterSet):
    lead = django_filters.UUIDFilter(field_name='lead__id')
    property = django_filters.UUIDFilter(field_name='property__id')
    bed = django_filters.UUIDFilter(field_name='bed__id')

    class Meta:
        model = Booking
        fields = ('status', 'payment_status', 'lead', 'property', 'bed')


class ReservationViewSet(AtomicViewSet):
    """
    POST /api/reservations/               - create reservation (creates soft lock)
    GET  /api/reservations/               - list reservations
    GET  /api/reservations/{id}/          - get reservation detail
    PATCH /api/reservations/{id}/         - update reservation
    POST /api/reservations/{id}/confirm/  - confirm reservation (creates booking)
    """
    queryset = Reservation.objects.select_related('lead', 'bed__room__property').all()
    serializer_class = ReservationSerializer
    filterset_class = ReservationFilter
    search_fields = ('lead__name', 'lead__phone')
    ordering = ('-createdAt',)

    def get_permissions(self):
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]

    def perform_create(self, serializer):
        lead = serializer.validated_data.get('lead')
        bed = serializer.validated_data.get('bed')
        # Create soft lock first
        soft_lock, error = create_reservation_lock(lead, bed)
        if error:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({'detail': error})
        serializer.save()

    @action(detail=True, methods=['post'], url_path='confirm')
    def confirm(self, request, pk=None):
        """POST /api/reservations/{id}/confirm/ — confirm reservation and create booking."""
        reservation = self.get_object()
        booking, error = confirm_reservation(reservation)
        if error:
            return Response({'detail': error}, status=status.HTTP_400_BAD_REQUEST)
        serializer = BookingSerializer(booking, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class BookingViewSet(AtomicViewSet):
    """
    GET    /api/bookings/          - list bookings
    POST   /api/bookings/          - create direct booking
    GET    /api/bookings/{id}/     - get booking detail
    PATCH  /api/bookings/{id}/     - update booking
    DELETE /api/bookings/{id}/     - cancel booking (admin only)
    """
    queryset = Booking.objects.select_related(
        'lead', 'bed__room__property', 'property', 'reservation', 'created_by'
    ).all()
    serializer_class = BookingSerializer
    filterset_class = BookingFilter
    search_fields = ('lead__name', 'lead__phone', 'property__name')
    ordering_fields = ('createdAt', 'move_in_date', 'amount')
    ordering = ('-createdAt',)

    def get_permissions(self):
        if self.action == 'destroy':
            return [IsAuthenticated(), IsAdminOrManager()]
        return [IsAuthenticated(), IsAdminManagerOrAgent()]

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        if getattr(user, 'role', None) == 'owner':
            from owners.models import Owner
            try:
                owner = Owner.objects.get(user=user)
                qs = qs.filter(property__owner=owner)
            except Owner.DoesNotExist:
                return Booking.objects.none()
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
