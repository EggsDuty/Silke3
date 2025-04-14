from django.shortcuts import get_object_or_404
from api.serializers import GameSerializer
from .models.Game import Game
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view

@api_view(['GET'])
def retrieveAllDeveloperInfo(request):
    games = Game.objects.all()
    serializer = GameSerializer(games, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def retrieveAllGameInfo(request, pk):
    game = get_object_or_404(Game, pk=pk)
    serializer = GameSerializer(game)
    return Response(serializer.data)

@api_view(['DELETE'])
def deleteGame(request, pk):
    try:
        game = Game.objects.get(pk=pk)
    except:
        return Response({'error': 'Game not found'}, status=status.HTTP_404_NOT_FOUND)
    
    game.delete()
    return Response({'message': 'Game deleted successfully'}, status=status.HTTP_204_NO_CONTENT)

@api_view(['PUT'])
def updateAllGameInfo(request, pk):
    game = Game.objects.get(pk=pk)
    serializer = GameSerializer(game, data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def addGame(request):
    serializer = GameSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
