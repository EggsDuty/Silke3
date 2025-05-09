from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.exceptions import PermissionDenied, ParseError
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework import viewsets, generics, mixins, status
from django.shortcuts import get_object_or_404

from api.serializers import GameSerializer, UserSerializer, ClientSerializer, DeveloperSerializer, UserWithClientSerializer, UserWithDeveloperSerializer
from .models import Game, Client, Developer
from .permissions import IsDeveloper, IsCreatorOrReadOnly

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

""" class DeveloperViewSet(viewsets.ModelViewSet):
    queryset = Developer.objects.all()
    serializer_class = DeveloperSerializer
    permission_classes = [IsOwner|IsAdminUser]

    @action(detail=True, methods=['get'])
    def games(self, request, pk=None):
        developer = self.get_object()

        games = developer.games.all()
        serializer = GameSerializer(games, many=True)

        return Response(serializer.data) """

class DeveloperOwnViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAdminUser|IsDeveloper]
    
    def get_object(self):
        developer = get_object_or_404(Developer, user=self.request.user)
        self.check_object_permissions(self.request, developer)
        return developer
    
    @action(detail=False, methods=['get'])
    def about(self, request, pk=None):
        developer = self.get_object()
        serializer = DeveloperSerializer(developer)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def games(self, request, pk=None):
        developer = self.get_object()
        games = developer.games.all()
        serializer = GameSerializer(games, many=True)
        return Response(serializer.data)
    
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





# AUTH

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
@permission_classes([AllowAny])
def register(request):
    if not 'role' in request.data:
            raise ParseError("Role is missing from the request.")
    
    role = request.data['role'].lower()

    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()

        newUserID = serializer.instance.id

        newData = request.data.copy()
        newData['user'] = newUserID

        if role == "developer":
            developerSerializer = DeveloperSerializer(data=newData)
            if developerSerializer.is_valid():
                developerSerializer.save()
            else:
                return Response({'success': False})
            
        elif role == "client":
            clientSerializer = ClientSerializer(data=newData)
            if clientSerializer.is_valid():
                clientSerializer.save()
            else:
                return Response({'success': False})

        return Response({'success': True})
    return Response(serializer.errors)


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
        return Response(developer.data)
    elif user.is_client():
        client = UserWithClientSerializer(request.user, many=False)
        return Response(client.data)