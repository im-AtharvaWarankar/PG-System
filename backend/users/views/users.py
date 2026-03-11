# Standard Imports
from rest_framework.viewsets import ModelViewSet
from rest_framework.views import Response
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken

from users.models import Users
from users.serializers import UsersSerializer, CreateUserSerializer, UserProfileSerializer
from users.filters import UsersFilter
from atomicloops.viewsets import AtomicViewSet
from atomicloops.permissions import IsAdminUser, IsAdminOrManager


class UsersView(AtomicViewSet):
    """
    CRUD for users. Accessible by Admin & Manager only.
    GET    /api/users/          - list users
    POST   /api/users/          - create user (admin only)
    GET    /api/users/{id}/     - retrieve user
    PATCH  /api/users/{id}/     - update user
    DELETE /api/users/{id}/     - deactivate user
    """
    queryset = Users.objects.all().order_by('-createdAt')
    serializer_class = UsersSerializer
    permission_classes = [IsAuthenticated, IsAdminOrManager]
    filterset_class = UsersFilter
    search_fields = ['full_name', 'email', 'phone']
    ordering_fields = ('createdAt', 'updatedAt', 'full_name')
    ordering = ('-createdAt',)

    def get_serializer_class(self):
        if self.action == 'create':
            return CreateUserSerializer
        return UsersSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [IsAuthenticated(), IsAdminUser()]
        return [IsAuthenticated(), IsAdminOrManager()]

    def destroy(self, request, *args, **kwargs):
        """Soft delete: deactivate user instead of deleting."""
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        # Blacklist all outstanding tokens
        tokens = OutstandingToken.objects.filter(user_id=instance.id)
        for token in tokens:
            BlacklistedToken.objects.get_or_create(token=token)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get', 'patch'], url_path='me', permission_classes=[IsAuthenticated])
    def me(self, request):
        """GET/PATCH /api/users/me/ - view or update own profile."""
        if request.method == 'GET':
            serializer = UserProfileSerializer(request.user, context={'request': request})
            return Response(serializer.data, status=status.HTTP_200_OK)
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

