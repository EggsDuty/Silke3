from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from api.boundaries import SteamService
from api.serializers import GameCreateSerializer

@api_view(["GET"])
def get_steam_game(request, id):
	game = SteamService.get_steam_game(request, id)
	if not game:
		return Response({"valid": False}, status=status.HTTP_404_NOT_FOUND)
	serializer = GameCreateSerializer(data=game)
	if serializer.is_valid():
		return Response(serializer.data)
	else:
		return Response(serializer.errors)

@api_view(["GET"])
def get_player_info(request, code):
	user_info = SteamService.get_player_info(request, code)
	return Response(user_info)