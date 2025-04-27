from django.contrib import admin
from .models.Game import Game
from .models.Client import Client
from .models.Developer import Developer

# Register your models here.

admin.site.register(Game)
admin.site.register(Client)
admin.site.register(Developer)

