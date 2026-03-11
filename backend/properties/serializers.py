from rest_framework import serializers
from .models import Property, Room, Bed


class BedSerializer(serializers.ModelSerializer):
    property_id = serializers.ReadOnlyField()

    class Meta:
        model = Bed
        fields = (
            'id', 'room', 'bed_number', 'status',
            'move_in_date', 'monthly_rent', 'property_id',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')


class RoomSerializer(serializers.ModelSerializer):
    beds = BedSerializer(many=True, read_only=True)
    vacant_beds_count = serializers.SerializerMethodField()

    class Meta:
        model = Room
        fields = (
            'id', 'property', 'room_number', 'room_type',
            'bed_count', 'floor', 'amenities', 'photos',
            'monthly_rent', 'beds', 'vacant_beds_count',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')

    def get_vacant_beds_count(self, obj):
        return obj.beds.filter(status='vacant').count()


class RoomListSerializer(serializers.ModelSerializer):
    vacant_beds_count = serializers.SerializerMethodField()

    class Meta:
        model = Room
        fields = (
            'id', 'room_number', 'room_type', 'bed_count',
            'floor', 'monthly_rent', 'vacant_beds_count',
        )

    def get_vacant_beds_count(self, obj):
        return obj.beds.filter(status='vacant').count()


class PropertySerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.name', read_only=True)
    zone_name = serializers.CharField(source='zone.name', read_only=True)
    vacant_beds_count = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = (
            'id', 'owner', 'owner_name', 'zone', 'zone_name',
            'name', 'city', 'area', 'address',
            'latitude', 'longitude', 'gender_allowed',
            'amenities', 'photos', 'description',
            'total_rooms', 'total_beds', 'vacant_beds_count',
            'monthly_rent_from', 'monthly_rent_to',
            'status', 'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')

    def get_vacant_beds_count(self, obj):
        from .models import Bed
        return Bed.objects.filter(room__property=obj, status='vacant').count()


class PropertyDetailSerializer(PropertySerializer):
    rooms = RoomListSerializer(many=True, read_only=True)

    class Meta(PropertySerializer.Meta):
        fields = PropertySerializer.Meta.fields + ('rooms',)
