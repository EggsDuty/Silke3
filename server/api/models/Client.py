from django.db import models
from api.models import Game, User

class Client(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="client", primary_key=True)
    games = models.ManyToManyField(Game, through='ClientGame')
    steam_code = models.CharField(max_length=30, blank=True)

    def __str__(self):
        return f"{self.user.email}"