from api.serializers import GameSerializer, UserSerializer, DeveloperSerializer, UserWithDeveloperSerializer
from .models import Game, Developer
from .permissions import IsOwner
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework import viewsets

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from django.contrib.auth.hashers import make_password, check_password

class DeveloperViewSet(viewsets.ModelViewSet):
    queryset = Developer.objects.all()
    serializer_class = DeveloperSerializer
    permission_classes=[IsOwner|IsAdminUser]

    @action(detail=True, methods=['get'])
    def games(self, request, pk=None):
        developer = self.get_object()

        games = developer.games.all()
        serializer = GameSerializer(games, many=True)

        return Response(serializer.data)

class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all()
    serializer_class = GameSerializer

    @action(detail=True, methods=['get'])
    def developer(self, request, pk=None):
        game = self.get_object()
        developer = game.developer
        serialiazer = DeveloperSerializer(developer)

        return Response(serialiazer.data)

class CustomTokenObtainPairView(TokenObtainPairView):
    permission_classes=[AllowAny]
    def post(self, request, *args, **kwargs):
        try:
            response = super().post(request, *args, **kwargs)
            tokens = response.data

            access_token = tokens['access']
            refresh_token = tokens['refresh']

            res = Response()
            res.data = {'success':True}

            res.set_cookie(
                key='access_token',
                value=str(access_token),
                httponly=True,
                secure=True,
                samesite='None',
                path='/'
            )
            res.set_cookie(
                key='refresh_token',
                value=str(refresh_token),
                httponly=True,
                secure=True,
                samesite='None',
                path='/'
            )

            return res
        
        except Exception as e:
            print(e)
            return Response({'success':False})
        
class CustomTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        try:
            refresh_token = request.COOKIES.get('refresh_token')

            request.data['refresh'] = refresh_token

            response = super().post(request, *args, **kwargs)
            
            tokens = response.data
            access_token = tokens['access']

            res = Response()

            res.data = {'refreshed': True}

            res.set_cookie(
                key='access_token',
                value=access_token,
                httponly=True,
                secure=True,
                samesite='None',
                path='/'
            )

            return res

        except Exception as e:
            print(e)
            return Response({'refreshed': False})

@api_view(['POST'])
def logout(request):
    try:
        res = Response()
        res.data = {'success':True}
        res.delete_cookie('access_token', path='/', samesite='None')
        res.delete_cookie('refresh_token', path='/', samesite='None')

        return res
    except Exception as e:
        print(e)
        return Response({'success':False})

@api_view(['GET'])
def is_authenticated(request):
    user = request.user
    #serializer = UserSerializer(user, many=False)
    #return Response({**serializer.data, 'role': "developer" if request.user.is_developer() else "client"})
    if user.is_developer():
        developer = UserWithDeveloperSerializer(request.user, many=False)
        return Response({**developer.data, 'role': "developer"})
    elif user.is_client():
        # should be anologous to the above once Client is made
        return Response()