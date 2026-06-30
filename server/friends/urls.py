from django.urls import path
from .views import (
    FriendListView,
    FriendRequestListCreateView,
    AcceptFriendRequestView,
    DeclineFriendRequestView,
    CancelFriendRequestView,
    RemoveFriendView,
    SuggestionsView,
)

urlpatterns = [
    path('', FriendListView.as_view(), name='friend-list'),
    path('requests/', FriendRequestListCreateView.as_view(), name='friend-requests'),
    path('requests/<int:pk>/accept/', AcceptFriendRequestView.as_view(), name='friend-request-accept'),
    path('requests/<int:pk>/decline/', DeclineFriendRequestView.as_view(), name='friend-request-decline'),
    path('requests/<int:pk>/', CancelFriendRequestView.as_view(), name='friend-request-cancel'),
    path('suggestions/', SuggestionsView.as_view(), name='friend-suggestions'),
    path('<int:pk>/', RemoveFriendView.as_view(), name='friend-remove'),
]
