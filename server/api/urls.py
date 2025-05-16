from rest_framework.routers import DefaultRouter
from django.urls import path
from . import views

router = DefaultRouter()

# Regular routes
urlpatterns = [
    path('developer/about/', views.DeveloperController.DeveloperOwnView.as_view()),
    path('developer/games/', views.DeveloperController.DeveloperOwnGames.as_view()),
]


# Viewset routes
router.register('games', views.GameController.GameViewSet)

urlpatterns += router.urls