from django.urls import path
from .views import (
    PostViewSet, LikeView, CommentViewSet, ShareView,
    CommentLikeView, CommentReactView, ShareCommentAsPostView,
    SuggestedUsersView,
)

urlpatterns = [
    # Posts CRUD
    path('', PostViewSet.as_view({'get': 'list', 'post': 'create'}), name='post-list'),
    path('<int:pk>/', PostViewSet.as_view({'get': 'retrieve', 'patch': 'partial_update', 'delete': 'destroy'}), name='post-detail'),

    # Post likes
    path('<int:post_id>/like/', LikeView.as_view(), name='post-like'),

    # Comments
    path('<int:post_id>/comments/', CommentViewSet.as_view({'get': 'list', 'post': 'create'}), name='post-comments'),

    # Comment likes
    path('comments/<int:comment_id>/like/', CommentLikeView.as_view(), name='comment-like'),

    # Comment emoji reactions
    path('comments/<int:comment_id>/react/', CommentReactView.as_view(), name='comment-react'),

    # Share comment as post
    path('comments/<int:comment_id>/share/', ShareCommentAsPostView.as_view(), name='comment-share-as-post'),

    # Share post
    path('<int:post_id>/share/', ShareView.as_view(), name='post-share'),

    # Suggested users
    path('suggested-users/', SuggestedUsersView.as_view(), name='suggested-users'),
]
