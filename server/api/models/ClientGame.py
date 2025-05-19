from django.db import models
from api.models import Client, Game

class ClientGame(models.Model):
    client = models.ForeignKey(Client, on_delete=models.RESTRICT)
    game = models.ForeignKey(Game, on_delete=models.CASCADE)
    time_played = models.IntegerField(default=0)
    in_game = models.BooleanField(default=False)