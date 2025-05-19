from decimal import Decimal
import random
import urllib.request, json, re

import dateutil.parser

from django.core.management.base import BaseCommand, CommandError
from api.models import Developer, Game, Genre

from django.contrib.auth import get_user_model
UserModel = get_user_model()

def clean_name(name):
    name = name.replace(" ", "").lower()
    name = re.sub('[^a-z_]+', '', name)
    return name[:15]

class Command(BaseCommand):
    help = "Add a game to the database by steamid"

    def add_arguments(self, parser):
        parser.add_argument("game_ids", nargs="+", type=int)

    def handle(self, *args, **options):
        for game_id in options["game_ids"]:
            try:
                url = "https://store.steampowered.com/api/appdetails?appids=" + str(game_id)

                with urllib.request.urlopen(url) as response:
                    game_json = response.read()

                game_dict = json.loads(game_json)
                game_data = game_dict[str(game_id)]['data']

                if len(game_data['developers'][0]) > 50:
                    self.stdout.write(
                        self.style.WARNING(f'Developer name was too long and was truncated.')
                    )

                developer_name = game_data['developers'][0][:50]
                cleaned_developer_name = clean_name(developer_name)
                fake_email = cleaned_developer_name + "@gmail.com"

                developer = Developer.objects.filter(user__email=fake_email).first() # The developer or None

                if not developer:
                    UserModel.objects.create_user(
                        username = cleaned_developer_name,
                        email = fake_email,
                        password = "test",
                        role="developer"
                    )
                    developer = Developer.objects.create(
                        developer_name = developer_name,
                        description = f"This is a description for the developer named {developer_name}",
                        country_established="USA",
                        established_at="2017-04-16",
                        user=UserModel.objects.get(email=fake_email)
                    )

                try:
                    possible_rating = Decimal(game_data['metacritic']['score'])
                except:
                    self.stdout.write(
                        self.style.WARNING(f'Rating not found on game {game_id}')
                    )
                    possible_rating = random.randint(50,100)

                new_game = Game.objects.create(
                    name = game_data['name'],
                    description = game_data['short_description'],
                    release_date = dateutil.parser.parse(game_data['release_date']['date']).strftime("%Y-%m-%d"),
                    rating = possible_rating,
                    price = Decimal(game_data['price_overview']['initial']) / 100,
                    steam_id = int(game_data['steam_appid']),
                    developer = developer
                )

                try:
                    genres = game_data['genres']
                    for genre in genres:
                        genre = genre['description']

                        new_genre = None
                        if Genre.objects.filter(name=genre).exists():
                            new_genre = Genre.objects.get(name=genre)
                        else:
                            new_genre = Genre.objects.create(
                                name = genre
                            )
                        new_game.genres.add(new_genre)
                except:
                    raise CommandError(f'Something went wrong with setting genres on {game_id}')

            except:
                raise CommandError(f'Something went wrong with getting game {game_id}')

            self.stdout.write(
                self.style.SUCCESS(f'Successfully added game {game_data['name']}')
            )