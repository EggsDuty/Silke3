from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from api.boundaries import StripeService
from api.models import WalletTransaction, Wallet
from api.models.WalletTransaction import Operation

@api_view(["POST"])
def validate_amount(request):
    amount = request.data['amount']
    errors = {
        "negative": "",
        "decimal": "",
        "zero": ""
    }
    valid = True
    if (amount < 0):
        errors["negative"] = "Amount cannot be negative"
        valid = False
    if (amount == 0):
        errors["zero"] = "Amount cannot be 0"
        valid = False
    if (amount % 1 != 0):
        errors["decimal"] = "Amount has to be a whole number"
        valid = False
    return Response({'valid': valid, 'errors': errors})

@api_view(["POST"])
def create_checkout_session(request):
    if request.method == 'POST':
        user = request.user
        print(request.data['amount'])
        amount = int(float(request.data['amount']) * 100)
        
        service = StripeService()
        session = service.create_embedded_session(
            amount=amount,
            user_id=user.id
        )
        return Response({'client_secret': session.client_secret, 'session_id': session.id})
    
    return Response({'error': 'Invalid method'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(["POST"])
def verify_payment(request):
    session_id = request.GET.get('session_id')
    service = StripeService()
    session = service.get_session_details(session_id)
    if (session.payment_status=='paid'):
        amount = session.amount_total / 100
        wallet = request.user.wallet
        wallet.sum = float(wallet.sum) + amount
        wallet.save()
        WalletTransaction.objects.create(sum=amount, action=Operation.ADD_MONEY, wallet=wallet)
    return Response({
        'status': session.payment_status,
        'amount': session.amount_total / 100
    })

@api_view(["GET"])
def get_wallet_sum(request):
    wallet = Wallet.objects.get(user=request.user)
    return Response({'sum': wallet.sum})

