from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets, status
from rest_framework.response import Response 
from django.shortcuts import get_object_or_404

from api.serializers import CartSerializer
from api.models import Cart, User, Client, Game

class CartViewSet(viewsets.ModelViewSet):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer

    permission_classes = [IsAuthenticated]

    def retrieve(self, request, *args, **kwargs):
        try:
            user_id = self.kwargs['pk']
            user = get_object_or_404(User, pk = user_id)
            client = get_object_or_404(Client, user = user)
            cart = get_object_or_404(Cart, client = client)
            price = cart.price
            print(price)
            return Response({'price': price}, status = status.HTTP_200_OK)
        except AttributeError:
            return Response({
                'error': 'error with price'}, status = status.HTTP_404_NOT_FOUND)

    def list(self, request, *args, **kwargs):
       cart = self.request.user.client.client
       serializer = CartSerializer(cart)
       return Response(serializer.data, status = status.HTTP_200_OK)
    
    def destroy(self, request, *args, **kwargs):
        game_id = self.kwargs['pk']
        cart = self.request.user.client.client
        game = Game.objects.get(id = game_id)
        print(f'Game name:',game.name, 'game price: ', game.price)
        print(f'Cart price before deleting: ', cart.price)
        cart.price = cart.price - game.price
        cart.save()
        print(f'Cart price after deleting: ', cart.price)
        cart.games.remove(game)
        return Response(status = status.HTTP_200_OK)

