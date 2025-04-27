from decimal import Decimal

from django.core.management.base import BaseCommand
from api.models import Game, Client, Developer
from api.models import Developer

from django.contrib.auth import get_user_model
UserModel = get_user_model()

class Command(BaseCommand):
    help = 'Creates application data'

    def handle(self, *args, **kwargs):
        UserModel.objects.create_user(
            username="sausas_makaronas",
            email="sausasmakaronas@gmail.com",
            password="test"
        )
        UserModel.objects.create_user(
            username="vanduobekeciupo",
            email="vbk@gmail.com",
            password="test"
        )

        clients = [
            Client(
                steam_code="76561198147337653",
                user=UserModel.objects.get(email="sausasmakaronas@gmail.com")
            ),
            Client(
                user=UserModel.objects.get(email="vbk@gmail.com")
            ),
        ]

        Client.objects.bulk_create(clients)