from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from api.models import ClientGame, Client
from api.permissions import IsClient

@api_view(["GET"])
@permission_classes([IsClient])
def get_client_playtime(request, id):
    try:
        client_game = ClientGame.objects.get(game=id, client=request.user.client.pk)
        return Response({"playtime": client_game.time_played})
    except:
        return Response({"playtime": None})

@api_view(["GET"])
@permission_classes([IsClient])
def check_if_client_has_steam_code(request):
    try:
        client= Client.objects.get(user=request.user)
        return Response({"steam_code": client.steam_code})
    except:
        return Response({"steam_code": None})

@api_view(["GET"])
def get_game_online_players(request, id):
    try:
        all_player_info = []
        online_players = ClientGame.objects.filter(game=id, in_game=True)
        for online_player in online_players:
            online_player_info = Client.objects.get(pk=online_player.client).user
            all_player_info.append({
                "id": online_player_info.pk,
                "name": online_player_info.username,
                "playtime": online_player.time_played,
                "country": online_player_info.country
            })

        return Response(all_player_info)
    except:
        return Response({"error": "Could not get online players"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(["GET"])
@permission_classes([IsClient])
def get_client_native_country(request):
    try:
        client_country= request.user.country
        return Response(client_country)
    except:
        return Response({"error": "Could not get client country"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)