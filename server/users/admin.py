from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'first_name', 'last_name', 'cell_number', 'is_active']
    search_fields = ['username', 'first_name', 'last_name', 'cell_number', 'email']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Smash Profile', {
            'fields': ('cell_number', 'date_of_birth', 'gender', 'bio', 'profile_image', 'location', 'education', 'workplace'),
        }),
    )
