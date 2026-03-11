from rest_framework import serializers
from .models import Users
from django.contrib.auth.password_validation import validate_password
from django.utils.translation import gettext_lazy as _


class UsersSerializer(serializers.ModelSerializer):

    class Meta:
        model = Users
        read_only_fields = ('id', 'email', 'is_superuser', 'createdAt', 'updatedAt')
        fields = (
            'id',
            'createdAt',
            'updatedAt',
            'full_name',
            'email',
            'phone',
            'role',
            'is_active',
            'is_staff',
            'is_superuser',
        )


class CreateUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])

    class Meta:
        model = Users
        fields = (
            'id',
            'full_name',
            'email',
            'password',
            'phone',
            'role',
            'is_active',
        )

    def create(self, validated_data):
        user = Users.objects.create(**validated_data)
        user.set_password(validated_data["password"])
        user.save()
        return user


class UpdatePasswordSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    confirmPassword = serializers.CharField(write_only=True, required=True)
    oldPassword = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = Users
        fields = ('oldPassword', 'password', 'confirmPassword')

    def validate(self, attrs):
        if attrs['password'] != attrs['confirmPassword']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def validate_oldPassword(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError({"oldPassword": "Old password is not correct"})
        return value

    def update(self, instance, validated_data):
        user = self.context['request'].user
        if user.pk != instance.pk and not (user.is_superuser or user.role == Users.ADMIN):
            raise serializers.ValidationError({"authorize": "You don't have permission for this user."})
        instance.set_password(validated_data['password'])
        instance.save()
        return instance


class UserProfileSerializer(serializers.ModelSerializer):
    """For viewing/updating own profile."""

    class Meta:
        model = Users
        read_only_fields = ('id', 'email', 'role', 'is_superuser', 'is_staff')
        fields = (
            'id',
            'full_name',
            'email',
            'phone',
            'role',
            'is_active',
            'createdAt',
            'updatedAt',
        )
