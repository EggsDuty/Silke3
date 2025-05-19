from api.models import Genre
from rest_framework.permissions import IsAuthenticated
from api.permissions import IsCreatorOrReadOnly
from rest_framework.response import Response
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action, api_view, permission_classes
from api.serializers import GameSerializer, GenreSerializer, OperatingSystemSerializer
from api.serializers import GameSerializer, GenreSerializer, OperatingSystemSerializer, GameCreateSerializer, GameSerializerLimited, SystemRequirementsSerializer
from api.models import Game, Genre, OperatingSystem, SystemRequirements, Client, ClientGame
from api.boundaries import SteamService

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
    
    def destroy(self, request, pk):
        order_exists = ClientGame.objects.filter(game=pk).exists()
        if order_exists:
            return Response(
                {"detail": "Game cannot be deleted as it has been purchased before."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return super().destroy(request, pk)

    

class GenreView(generics.ListAPIView):
    queryset = Genre.objects.all()
    serializer_class = GenreSerializer

class OperatingSystemsView(generics.ListAPIView):
    queryset = OperatingSystem.objects.all()
    serializer_class = OperatingSystemSerializer

class DisplayGameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer
    permission_classes=[IsAuthenticated&IsCreatorOrReadOnly]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return GameSerializerLimited
        return super().get_serializer_class()
    
    def create(self, request):
        request.data['developer'] = request.user.id
        if ('genre_ids' in request.data):
            genres = request.data['genre_ids']
            request.data['genres'] = genres
        serializer = GameCreateSerializer(data=request.data, many=False)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def list(self, request):
        queryset = Game.objects.all()
        queryset_filtered = queryset.filter(client_visibility=True)
        serializer = GameSerializerLimited(queryset_filtered, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def retrieve(self, request, *args, **kwargs):
        game_id = self.kwargs['pk']
        game = Game.objects.get(pk=game_id)
        if (game.steam_id):
            developer_name = game.developer.developer_name
            steam_game = SteamService.get_steam_game_for_display(request, game.steam_id)
            if (steam_game['success'] is False):
                return Response({'success': steam_game['success']}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            if (steam_game['image']!=''):
                game.image=steam_game['image']
            if (steam_game['name']!=''):
                game.name=steam_game['name']
            game.save()
            genres = Genre.objects.filter(id__in=steam_game['genres'])
            serialized_genres = GenreSerializer(genres, many=True)
            return Response({'steam_game': steam_game, 'developer': developer_name, 'genres': serialized_genres.data, 'success': steam_game['success']}, status=status.HTTP_200_OK)
        else:
            serialized_game = GameSerializer(game)
            genres = Genre.objects.filter(games=game)
            serialized_genres = GenreSerializer(genres, many=True)
            system_requirements = SystemRequirements.objects.filter(game=game).first()
            serialized_requirements = SystemRequirementsSerializer(system_requirements)
            operating_system = OperatingSystem.objects.filter(systemrequirements=system_requirements)
            serialized_os = OperatingSystemSerializer(operating_system, many=True)

            return Response({'game': serialized_game.data, 
                             'operating_systems': serialized_os.data, 
                             'system_requirements': serialized_requirements.data, 
                             'genres': serialized_genres.data,
                             'developer': game.developer.developer_name}, 
                             status=status.HTTP_200_OK)
        return Response(status=status.HTTP_400_BAD_REQUEST)
    
@api_view(["GET"])
def is_game_owned(request, game_id):
    client = Client.objects.filter(user=request.user).first()
    if (client is not None):
        game = Game.objects.filter(id=game_id, client=client).first()
        if (game is not None):
            return Response({'is_owned': True})
        else:
            return Response({'is_owned': False})
    else:
        return Response({'is_owned': True})