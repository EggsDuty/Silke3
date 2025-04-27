from decimal import Decimal

from django.core.management.base import BaseCommand
from api.models import Game, Client, Developer
from api.models import Developer

from django.contrib.auth import get_user_model
UserModel = get_user_model()

class Command(BaseCommand):
    help = 'Creates application data'

    def handle(self, *args, **kwargs):
        UserModel.objects.create_superuser(
            username="admin",
            email="admin@gmail.com",
            password="admin"
        )

        UserModel.objects.create_user(
            username="gearboxguy123",
            email="gearbox@gmail.com",
            password="test"
        )
        UserModel.objects.create_user(
            username="hkfanbiggest",
            email="teamcherry@gmail.com",
            password="test"
        )
        UserModel.objects.create_user(
            username="hoppingbunny49",
            email="hopoogames@gmail.com",
            password="test"
        )
        UserModel.objects.create_user(
            username="vikingman1",
            email="irongate@gmail.com",
            password="test"
        )
        UserModel.objects.create_user(
            username="xx_zenithblade_xx",
            email="relogic@gmail.com",
            password="test"
        )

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

        developers = [
            Developer(
                developer_name="Gearbox Software",
                description="We are an award-winning developer of interactive entertainment based near dallas, texas. Founded in february 1999 by game industry veterans and led to this day by its founding developers, gearbox software has distinguished itself as one of the most respected and recognized video game makers in the world.",
                country_established="USA",
                established_at="1999-02-16",
                user=UserModel.objects.get(email="gearbox@gmail.com")
            ),
            Developer(
                developer_name="Team Cherry",
                description="Team Cherry is a small indie games team in Adelaide, South Australia. Our mission is to build crazy and exciting worlds for you to explore and conquer.",
                country_established="Australia",
                established_at="2014-01-01",
                user=UserModel.objects.get(email="teamcherry@gmail.com")
            ),
            Developer(
                developer_name="Hopoo Games",
                description="Hopoo Games was founded in 2012 with a creative vision - to make games we like to play!\nSince then, we have made multiple award-winning, genre defining games - and intend to continue doing just that. We pride ourselves in our innovative and agile designs, and we're always looking for exciting game ideas to bring to life.",
                country_established="USA",
                established_at="2012-05-06",
                user=UserModel.objects.get(email="hopoogames@gmail.com")
            ),
            Developer(
                developer_name="Iron Gate",
                description="Iron Gate is a small game development studio from Sweden, founded in 2018 by two industry veterans. We're best known for our viking adventure game Valheim, which has sold over 12 million copies worldwide.",
                country_established="Sweden",
                established_at="2018-04-02",
                user=UserModel.objects.get(email="irongate@gmail.com")
            ),
            Developer(
                developer_name="Re-Logic",
                description="Re-Logic is a rapidly growing Indie gaming development & publishing company headed by Andrew “Redigit” Spinks.\nBest known for its core franchise, Terraria - the revolutionary 2D Sandbox Adventure game that has entertained millions across PC, Console, and mobile platforms - Re-Logic strives to maintain innovation in gaming without abandoning its indie roots.",
                country_established="USA",
                established_at="2011-09-05",
                user=UserModel.objects.get(email="relogic@gmail.com")
            ),
        ]

        Client.objects.bulk_create(clients)
        Developer.objects.bulk_create(developers)

        games = [
            Game(
                name="Hollow Knight",
                description="Forge your own path in Hollow Knight! An epic action adventure through a vast ruined kingdom of insects and heroes. Explore twisting caverns, battle tainted creatures and befriend bizarre bugs, all in a classic, hand-drawn 2D style.",
                release_date="2017-02-24",
                price=Decimal('14.79'),
                steam_id=367520,
                developer=Developer.objects.get(user__email="teamcherry@gmail.com")
            ),
            Game(
                name="Borderlands 2",
                description="The Ultimate Vault Hunter's Upgrade lets you get the most out of the Borderlands 2 experience",
                release_date="2012-09-20",
                price=Decimal('29.99'),
                steam_id=49520,
                developer=Developer.objects.get(user__email="gearbox@gmail.com")
            ),
            Game(
                name="Risk of Rain 2",
                description="Escape a chaotic alien planet by fighting through hordes of frenzied monsters - with your friends, or on your own. Combine loot in surprising ways and master each character until you become the havoc you feared upon your first crash landing.",
                release_date="2020-08-11",
                price=Decimal('24.99'),
                steam_id=632360,
                developer=Developer.objects.get(user__email="hopoogames@gmail.com")
            ),
            Game(
                name="Valheim",
                description="A brutal exploration and survival game for 1-10 players, set in a procedurally-generated purgatory inspired by viking culture. Battle, build, and conquer your way to a saga worthy of Odin's patronage!",
                release_date="2021-02-02",
                price=Decimal('19.99'),
                steam_id=892970,
                developer=Developer.objects.get(user__email="irongate@gmail.com")
            ),
            Game(
                name="Terraria",
                description="Dig, fight, explore, build! Nothing is impossible in this action-packed adventure game. Four Pack also available!",
                release_date="2011-05-16",
                price=Decimal('9.75'),
                steam_id=105600,
                developer=Developer.objects.get(user__email="relogic@gmail.com")
            ),
        ]
        Game.objects.bulk_create(games)