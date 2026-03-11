from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReservationViewSet, BookingViewSet

router = DefaultRouter()
router.register('reservations', ReservationViewSet, basename='reservations')
router.register('bookings', BookingViewSet, basename='bookings')

urlpatterns = [
    path('', include(router.urls)),
]
