from django.urls import path
from .views import DiscoverView, SmashView, PassView, MatchListView

urlpatterns = [
    path('discover/', DiscoverView.as_view(), name='matching-discover'),
    path('smash/', SmashView.as_view(), name='matching-smash'),
    path('pass/', PassView.as_view(), name='matching-pass'),
    path('matches/', MatchListView.as_view(), name='matching-matches'),
]
