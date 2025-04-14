from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import lorem_ipsum
from api.models import Game
from api.models import Developer

class Command(BaseCommand):
    help = 'Creates application data'

    def handle(self, *args, **kwargs):
        games = [
            Game(
                name="Hollow Knight",
                description="Forge your own path in Hollow Knight! An epic action adventure through a vast ruined kingdom of insects and heroes. Explore twisting caverns, battle tainted creatures and befriend bizarre bugs, all in a classic, hand-drawn 2D style.",
                release_date="2017-02-24",
                price=Decimal('14.79'),
                steam_id=367520,
                developer=Developer.objects.get(pk=1)
            ),
            Game(
                name="Borderlands 2",
                description="The Ultimate Vault Hunter's Upgrade lets you get the most out of the Borderlands 2 experience",
                release_date="2012-09-20",
                price=Decimal('29.99'),
                steam_id=49520,
                developer=Developer.objects.get(pk=1)
            ),
            Game(
                name="Risk of Rain 2",
                description="Escape a chaotic alien planet by fighting through hordes of frenzied monsters - with your friends, or on your own. Combine loot in surprising ways and master each character until you become the havoc you feared upon your first crash landing.",
                release_date="2020-08-11",
                price=Decimal('24.99'),
                steam_id=632360,
                developer=Developer.objects.get(pk=1)
            ),
            Game(
                name="Valheim",
                description="A brutal exploration and survival game for 1-10 players, set in a procedurally-generated purgatory inspired by viking culture. Battle, build, and conquer your way to a saga worthy of Odin's patronage!",
                release_date="2021-02-02",
                price=Decimal('19.99'),
                steam_id=892970,
                developer=Developer.objects.get(pk=1)
            ),
            Game(
                name="Terraria",
                description="Dig, fight, explore, build! Nothing is impossible in this action-packed adventure game. Four Pack also available!",
                release_date="2011-05-16",
                price=Decimal('9.75'),
                steam_id=105600,
                developer=Developer.objects.get(pk=1)
            ),
        ]

        Game.objects.bulk_create(games)