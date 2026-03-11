from rest_framework import serializers
from .models import SoftLock, Reservation, Booking


class SoftLockSerializer(serializers.ModelSerializer):
    bed_number = serializers.CharField(source='bed.bed_number', read_only=True)
    lead_name = serializers.CharField(source='lead.name', read_only=True)
    is_expired = serializers.SerializerMethodField()

    class Meta:
        model = SoftLock
        fields = ('id', 'bed', 'bed_number', 'lead', 'lead_name', 'expires_at', 'is_active', 'is_expired', 'createdAt')
        read_only_fields = ('id', 'createdAt', 'is_active')

    def get_is_expired(self, obj):
        return obj.is_expired()


class ReservationSerializer(serializers.ModelSerializer):
    lead_name = serializers.CharField(source='lead.name', read_only=True)
    bed_number = serializers.CharField(source='bed.bed_number', read_only=True)
    property_name = serializers.CharField(source='bed.room.property.name', read_only=True)

    class Meta:
        model = Reservation
        fields = (
            'id', 'lead', 'lead_name', 'bed', 'bed_number', 'property_name',
            'status', 'payment_status', 'amount', 'move_in_date', 'notes',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')


class BookingSerializer(serializers.ModelSerializer):
    lead_name = serializers.CharField(source='lead.name', read_only=True)
    bed_number = serializers.CharField(source='bed.bed_number', read_only=True)
    property_name = serializers.CharField(source='property.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)

    class Meta:
        model = Booking
        fields = (
            'id', 'reservation', 'lead', 'lead_name',
            'bed', 'bed_number', 'property', 'property_name',
            'status', 'move_in_date', 'move_out_date',
            'amount', 'security_deposit', 'payment_status',
            'created_by', 'created_by_name', 'notes',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt', 'created_by')
