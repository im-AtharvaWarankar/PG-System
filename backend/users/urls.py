from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views.users import UsersView
from .views.update_password import UpdatePasswordView
from .views.login import LoginView, AdminLoginView
from .views.logout import LogoutView, LogoutAllView
from .views.reset_password import (
    reset_password_validate_token,
    reset_password_confirm,
    reset_password_request_token,
)
from .views.admin_reset_password import (
    admin_reset_password_validate_token,
    admin_reset_password_confirm,
    admin_reset_password_request_token,
)

router = DefaultRouter()
router.register('users', UsersView, basename='users')

urlpatterns = [
    # Auth endpoints
    path('api/auth/login/', LoginView.as_view(), name='login'),
    path('api/auth/admin-login/', AdminLoginView.as_view(), name='admin-login'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('api/auth/logout/', LogoutView.as_view(), name='logout'),
    path('api/auth/logout-all/', LogoutAllView.as_view(), name='logout-all'),
    path('api/auth/update-password/<uuid:pk>/', UpdatePasswordView.as_view(), name='update-password'),
    # Password reset
    path('api/auth/reset-password/validate-token/', reset_password_validate_token, name='reset-password-validate'),
    path('api/auth/reset-password/confirm/', reset_password_confirm, name='reset-password-confirm'),
    path('api/auth/reset-password/request/', reset_password_request_token, name='reset-password-request'),
    # Admin password reset
    path('api/auth/admin-reset-password/validate-token/', admin_reset_password_validate_token),
    path('api/auth/admin-reset-password/confirm/', admin_reset_password_confirm),
    path('api/auth/admin-reset-password/request/', admin_reset_password_request_token),
]

urlpatterns += router.urls

