from django.shortcuts import get_object_or_404
from api.serializers import GameSerializer
from api.models import Game
from rest_framework.response import Response
from rest_framework.decorators import api_view

@api_view(['GET'])
def game_list(request):
    games = Game.objects.all()
    serializer = GameSerializer(games, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def game_detail(request, pk):
    game = get_object_or_404(Game, pk=pk)
    serializer = GameSerializer(game)
    return Response(serializer.data)