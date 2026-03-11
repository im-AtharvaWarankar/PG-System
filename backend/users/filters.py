from atomicloops.filters import AtomicDateFilter
from .models import Users


class UsersFilter(AtomicDateFilter):
    class Meta:
        model = Users
        fields = ('is_active', 'is_superuser', 'is_staff', 'role')
