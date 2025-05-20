import stripe
from django.conf import settings

class StripeService:
    def __init__(self):
        stripe.api_key = settings.STRIPE_SECRET_KEY

    def create_embedded_session(self, amount, user_id):
        return stripe.checkout.Session.create(
            ui_mode="embedded",
            payment_method_types=['card'],
            line_items=[{
                "price_data": {
                    "currency": "eur",
                    "product_data": {"name": "Funds Top-Up"},
                    "unit_amount": amount,
                },
                "quantity": 1,
            }],
            mode="payment",
            metadata={'user_id': user_id},
            redirect_on_completion="never"
        )

    def get_session_details(self, session_id):
        return stripe.checkout.Session.retrieve(session_id)
