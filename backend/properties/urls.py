from django.urls import path, include
from rest_framework_nested import routers
from rest_framework.routers import DefaultRouter
from .views import PropertyViewSet, RoomViewSet, BedViewSet

router = DefaultRouter()
router.register('', PropertyViewSet, basename='properties')

# Nested: /api/properties/{property_pk}/rooms/
rooms_router = routers.NestedDefaultRouter(router, '', lookup='property')
rooms_router.register('rooms', RoomViewSet, basename='property-rooms')

# Nested: /api/properties/{property_pk}/rooms/{room_pk}/beds/
beds_router = routers.NestedDefaultRouter(rooms_router, 'rooms', lookup='room')
beds_router.register('beds', BedViewSet, basename='room-beds')

urlpatterns = [
    path('', include(router.urls)),
    path('', include(rooms_router.urls)),
    path('', include(beds_router.urls)),
]
