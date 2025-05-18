from rest_framework import generics
from rest_framework.response import Response

from api.serializers import GameSerializer

class ClientOwnedGames(generics.ListAPIView):
    serializer_class = GameSerializer

    def get_queryset(self):
        return self.request.user.client.games