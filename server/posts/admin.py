from django.contrib import admin
from .models import Post, Comment, Like, Share


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['user', 'type', 'privacy', 'created_at']
    list_filter = ['type', 'privacy']
    search_fields = ['content', 'user__username']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['user', 'post', 'type', 'created_at']


admin.site.register(Like)
admin.site.register(Share)
