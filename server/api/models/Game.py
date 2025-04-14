from django.db import models
from .Developer import Developer

class Game(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    release_date = models.DateField()
    price = models.DecimalField(max_digits=7, decimal_places=2)
    image = models.ImageField(upload_to='gameImages/', blank=True, null=True)
    client_visibility = models.BooleanField(default=False)
    steam_id = models.PositiveIntegerField(blank=True, null=True)

    developer = models.ForeignKey(Developer, on_delete=models.RESTRICT, related_name="games")

    def __str__(self):
        return f"{self.steam_id} {self.name}"