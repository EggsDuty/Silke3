from rest_framework.decorators import api_view
from rest_framework.response import Response
from api.boundaries import SteamService
from api.serializers import GameCreateSerializer

@api_view(["GET"])
def get_steam_game(request, id):
	game = SteamService.get_steam_game(request, id)
	serializer = GameCreateSerializer(data=game)
	if serializer.is_valid():
		return Response(serializer.data)
	else:
		return Response(serializer.errors)


	