from django.db import models
from .Game import Game
from .Client import Client

class Cart(models.Model):
    price = models.DecimalField(max_digits=7, decimal_places=2, default = 0)

    client = models.OneToOneField(Client, on_delete=models.CASCADE, related_name='client')
    games = models.ManyToManyField(Game, related_name='cart_games',blank=True, null=True)

    def _str_(self):
        return f"{self.price} {self.client} {self.games}"