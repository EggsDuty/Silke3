from rest_framework import generics
from rest_framework.response import Response
from rest_framework.decorators import api_view

from api.serializers import GameSerializer, UserWithClientSerializer, UserWithDeveloperSerializer

class ClientOwnedGames(generics.ListAPIView):
    serializer_class = GameSerializer

    def get_queryset(self):
        return self.request.user.client.games
    
@api_view(['GET'])
def is_authenticated(request):
    user = request.user
    #serializer = UserSerializer(user, many=False)
    #return Response({**serializer.data, 'role': "developer" if request.user.is_developer() else "client"})
    if user.is_developer():
        developer = UserWithDeveloperSerializer(request.user, many=False)
        return Response(developer.data)
    elif user.is_client():
        client = UserWithClientSerializer(request.user, many=False)
        return Response(client.data)