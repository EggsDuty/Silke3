from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets, status
from rest_framework.response import Response 
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from decimal import Decimal

from api.serializers import CartSerializer, OrderSerializer, GameSerializerLimited
from api.models import Cart, User, Client, Game, Order, WalletTransaction
from api.models.WalletTransaction import Operation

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
    
    def create(self, request):
        try: 
            client = request.user.client
            cart = self.request.user.client.client
            games = cart.games.all()
            order = Order.objects.create(
                address = request.data['address'],
                post_code = request.data['postCode'],
                phone_number = request.data['phoneNumber'],
                client = client
            )
            order.games.set(games)
            order.save()
            return Response({"orderid": order.id}, status=status.HTTP_201_CREATED)
        except Exception as e:
            print(f'Error',e)
            return Response(status=status.HTTP_400_BAD_REQUEST)
    


@api_view(["POST"])
def check_if_mandatory_fields_are_filled(request):
    order = request.data
    errors = {}

    if order["address"] == "":
        errors["address"] = "Address is required."
    if order["postCode"] == "":
        errors["postCode"] = "Post code is required."
    if order["phoneNumber"] == "":
        errors["phoneNumber"] = "Phone number is required."

    if (len(errors) > 0):
        valid = False
    else:
        valid = True
    return Response({"valid": valid, "errors": errors})

@api_view(["POST"])
def check_if_input_length_valid(request):
    order = request.data
    errors = {}

    if (len(order["address"]) > 50): 
        errors["address"] = "Address should be less than 50 characters."
    if (len(order["postCode"]) > 15): 
        errors["postCode"] = "Post code should be less than 15 characters."
    if (len(order["phoneNumber"]) > 15): 
        errors["phoneNumber"] = "Phone number should be less than 15 characters."

    if (len(errors) > 0):
        valid = False
    else:
        valid = True
    return Response({"valid": valid, "errors": errors})

@api_view(["GET"])
def retrieve_order_data(request, id):
    print(f'order id', id)
    try:
        order = Order.objects.get(id=id)
        sum = order.client.client.price
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)
    serialized_order = OrderSerializer(order)
    serialized_games = GameSerializerLimited(order.games.all(), many = True)
    return Response({"order": serialized_order.data, "games": serialized_games.data, "sum": sum}, status=status.HTTP_200_OK)

@api_view(["POST"])
def check_if_enough_money(request):
    orderid = request.data["orderid"]
    sum = request.data["sum"]
    sum = Decimal(sum)
    wallet = request.user.wallet
    order = Order.objects.get(id=orderid)


    if (sum > wallet.sum):
        order.finished = True;
        order.save()
        return Response({"valid": False, "message": "Insufficient funds." })
    else:
        order.payed_for = True
        order.finished = True
        order.save()
        wallet.sum = wallet.sum - sum
        wallet.save()
        wallet_transaction = WalletTransaction.objects.create(
            sum = sum,
            action = Operation.PAYMENT,
            wallet = wallet
        )
        wallet_transaction.save()
        cart = request.user.client.client
        cart.games.clear()
        cart.save()

    return Response({"valid": True, "message": "Payed for order successfully."}, status=status.HTTP_200_OK)

@api_view(["POST"])
def put(request):
    game_id = request.data["gameid"]
    game = Game.objects.get(pk=game_id)

    cart = request.user.client.client
    message = ""
    if not cart.games.filter(pk=game.pk).exists():
        cart.games.add(game)
        cart.price = cart.price + game.price
        cart.save()
        message = "Successfully added game to cart."
    else:
        message = "Game is already in the cart."

    return Response({"valid": True, "message": message}, status=status.HTTP_200_OK)
