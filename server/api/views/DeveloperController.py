from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.exceptions import PermissionDenied, ParseError
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework import viewsets, generics, mixins, status
from django.shortcuts import get_object_or_404

from api.serializers import DeveloperSerializer, GameSerializer, DeveloperWithGamesSerializer
from api.models import Developer, Game
from api.permissions import IsDeveloper
    
class DeveloperOwnView(generics.RetrieveAPIView):
    serializer_class = DeveloperSerializer
    permission_classes = [IsAuthenticated&(IsDeveloper|IsAdminUser)]

    def get_object(self):
        return get_object_or_404(Developer, user=self.request.user)
    
class DeveloperOwnGames(generics.ListAPIView):
    serializer_class = GameSerializer
    permission_classes = [IsAuthenticated&(IsDeveloper|IsAdminUser)]

    def get_queryset(self):
        return self.request.user.developer.games
    
class DeveloperInfoView(generics.RetrieveAPIView):
    serializer_class = DeveloperWithGamesSerializer
    permission_classes = [IsAuthenticated&(IsDeveloper|IsAdminUser)]

    def get_object(self):
        return get_object_or_404(Developer, user=self.request.user)