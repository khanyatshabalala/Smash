from django.contrib import admin
from .models import SmashAction, Match


@admin.register(SmashAction)
class SmashActionAdmin(admin.ModelAdmin):
    list_display = ['from_user', 'to_user', 'action', 'created_at']
    list_filter = ['action']


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = ['user1', 'user2', 'created_at']
