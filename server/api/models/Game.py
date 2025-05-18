from django.db import models
from .Developer import Developer
from .Genre import Genre
from .SystemRequirements import SystemRequirements

class Game(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    release_date = models.DateField()
    rating = models.IntegerField(blank=True, null=True)
    price = models.DecimalField(max_digits=7, decimal_places=2)
    image = models.ImageField(upload_to='gameImages/', blank=True, null=True)
    client_visibility = models.BooleanField(default=False)
    steam_id = models.PositiveIntegerField(blank=True, null=True)

    genres = models.ManyToManyField(Genre, related_name='games', blank=True, null=True)
    system_requirements = models.OneToOneField(SystemRequirements, on_delete=models.CASCADE, blank=True, null=True)
    developer = models.ForeignKey(Developer, on_delete=models.RESTRICT, related_name="games")

    def __str__(self):
        return f"{self.id}: {self.steam_id} {self.name}"
    
    def __eq__(self, other):
        return self.id == other.id
    
    def __hash__(self):
        return self.id