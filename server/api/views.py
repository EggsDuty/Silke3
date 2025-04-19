from api.serializers import GameSerializer, DeveloperSerializer
from .models import Game, Developer
from .permissions import IsOwner
from rest_framework.permissions import IsAdminUser
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework import viewsets

from django.contrib.auth.hashers import make_password, check_password

class DeveloperViewSet(viewsets.ModelViewSet):
    queryset = Developer.objects.all()
    serializer_class = DeveloperSerializer
    permission_classes=[IsOwner|IsAdminUser]

    @action(detail=True, methods=['get'])
    def games(self, request, pk=None):
        developer = self.get_object()

        games = developer.games.all()
        serializer = GameSerializer(games, many=True)

        return Response(serializer.data)

class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer

    @action(detail=True, methods=['get'])
    def developer(self, request, pk=None):
        game = self.get_object()
        developer = game.developer
        serialiazer = DeveloperSerializer(developer)

        return Response(serialiazer.data)
