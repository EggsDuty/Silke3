from rest_framework.permissions import IsAuthenticated
from api.permissions import IsCreatorOrReadOnly
from rest_framework.response import Response
from rest_framework import viewsets, status

from api.serializers import GameSerializer
from api.models import Game

class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
    permission_classes=[IsAuthenticated&IsCreatorOrReadOnly]
    
    def create(self, request):
        request.data['developer'] = request.user.id
        serializer = GameSerializer(data=request.data, many=False)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)