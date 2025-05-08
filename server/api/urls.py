from rest_framework.routers import DefaultRouter
from django.urls import path
from . import views

urlpatterns = [
    #path('developer/games/', views.retrieveAllDeveloperInfo),
    #path('developer/games/<int:pk>/', views.retrieveAllGameInfo),
    #path('developer/games/<int:pk>/delete', views.deleteGame),
    #path('developer/games/<int:pk>/update', views.updateAllGameInfo),
    #path('developer/games/create', views.addGame),
    
    #path('games/', views.GameViewSet.as_view()),
]

router = DefaultRouter()

router.register('developer', views.DeveloperOwnViewSet, basename="developer")
router.register('games', views.GameViewSet)

urlpatterns += router.urls