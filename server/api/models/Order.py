from django.db import models
from .Game import Game
from .Client import Client

class Order(models.Model):
    address = models.CharField(max_length=50, blank=True)
    post_code = models.CharField(max_length=15, blank=True)
    phone_number = models.CharField(max_length=15, blank=True)
    sumbitted_at = models.DateField(auto_now=True)
    payed_for = models.BooleanField(default=False)
    finished = models.BooleanField(default=False)

    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='orders')
    games = models.ManyToManyField(Game, related_name='order_games')

    def __str__(self):
        return f"{self.address} {self.sumbitted_at}"