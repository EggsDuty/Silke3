from django.urls import path
from . import views

urlpatterns = [
    path('developer/games/', views.game_list),
    path('developer/games/<int:pk>/', views.game_detail),
    path('developer/games/<int:pk>/delete', views.game_delete),
    path('developer/games/<int:pk>/update', views.game_update),
    path('developer/games/create', views.game_create),
]