from rest_framework.permissions import IsAuthenticated
from api.permissions import IsCreatorOrReadOnly
from rest_framework.response import Response
from rest_framework import viewsets, status, generics

from api.serializers import GameSerializer, GenreSerializer, OperatingSystemSerializer, GameCreateSerializer
from api.models import Game, Genre, OperatingSystem

class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameCreateSerializer
    permission_classes=[IsAuthenticated&IsCreatorOrReadOnly]
    
    def create(self, request):
        request.data['developer'] = request.user.id
        if 'genre_ids' in request.data:
            request.data['genres'] = request.data['genre_ids']
        serializer = GameCreateSerializer(data=request.data, many=False)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def update(self, request, pk):
        instance = self.get_object()
        if 'genre_ids' in request.data:
            request.data['genres'] = request.data['genre_ids']
        request.data['developer'] = request.user.id
        print(request.data)
        serializer = self.get_serializer(instance, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

class GenreView(generics.ListAPIView):
    queryset = Genre.objects.all()
    serializer_class = GenreSerializer

class OperatingSystemsView(generics.ListAPIView):
    queryset = OperatingSystem.objects.all()
    serializer_class = OperatingSystemSerializer