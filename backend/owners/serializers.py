from rest_framework import serializers
from .models import Owner
from users.serializers import UsersSerializer


class OwnerSerializer(serializers.ModelSerializer):
    name = serializers.ReadOnlyField()
    phone = serializers.ReadOnlyField()
    email = serializers.ReadOnlyField()

    class Meta:
        model = Owner
        fields = (
            'id', 'user', 'name', 'phone', 'email',
            'company_name', 'address', 'gst_number', 'pan_number',
            'bank_account', 'bank_name', 'ifsc_code',
            'createdAt', 'updatedAt',
        )
        read_only_fields = ('id', 'createdAt', 'updatedAt')


class OwnerDetailSerializer(OwnerSerializer):
    user = UsersSerializer(read_only=True)

    class Meta(OwnerSerializer.Meta):
        pass
