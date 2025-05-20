import random
import urllib.request, json
import dateutil.parser
from decimal import Decimal
from random import sample
import os

from api.models import Genre, Game

class SteamService():
	def get_steam_game(request, id):
		developer = request.user.developer

		url = "https://store.steampowered.com/api/appdetails?cc=LT&appids=" + str(id)

		with urllib.request.urlopen(url) as response:
			game_json = response.read()

		game_dict = json.loads(game_json)

		success = game_dict[str(id)]['success']

		if (success == False):
			return False

		game_data = game_dict[str(id)]['data']
		try:
			possible_rating = Decimal(game_data['metacritic']['score'])
		except:	
			possible_rating = random.randint(50,100)

		genre_ids = []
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
			genre_ids.append(new_genre.id)

		parsed_game_data = {
			"name": game_data['name'],
			"description": game_data['short_description'],
			"rating": possible_rating,
			"release_date": dateutil.parser.parse(game_data['release_date']['date']).strftime("%Y-%m-%d"),
			"price": Decimal(game_data['price_overview']['initial']) / 100,
			"client_visibility": False,
			"steam_id": int(game_data['steam_appid']),	
			"genres": genre_ids,
			"developer": developer.pk
		}

		return parsed_game_data
	
	def get_player_info(data, code):
		steam_key = os.environ.get('STEAM_API_KEY')
		try:
			url = f"http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key={steam_key}&cc=LT&steamids=" + str(code)

			with urllib.request.urlopen(url) as response:
				game_json = response.read()

			game_dict = json.loads(game_json)

			country = game_dict["response"]["players"][0]["loccountrycode"]

		except:
			country = None

		
		try:
			url = f" http://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key={steam_key}&include_appinfo=true&cc=LT&steamid={code}&format=json"

			with urllib.request.urlopen(url) as response:
				game_json = response.read()

			game_dict = json.loads(game_json)

			owned_games = []

			for owned_game in game_dict["response"]["games"]:
				game_obj = {
					"steam_code": owned_game["appid"],
					"name": owned_game["name"],
					"playtime": owned_game["playtime_forever"]
				}
				owned_games.append(game_obj)

		except:
			owned_games = None

		return {"country": country, "owned_games": owned_games}


	def get_steam_game_for_display(request, id):

		url = "https://store.steampowered.com/api/appdetails??cc=LT&appids=" + str(id)

		with urllib.request.urlopen(url) as response:
			game_json = response.read()

		game_dict = json.loads(game_json)

		success_status = game_dict[str(id)]['success']
		if (success_status is False):
			return game_dict[str(id)]
		game_data = game_dict[str(id)]['data']
		try:
			possible_rating = Decimal(game_data['metacritic']['score'])
		except:	
			possible_rating = random.randint(50,100)

		genre_ids = []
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
			genre_ids.append(new_genre.id)
		parsed_game_data = {
			"name": game_data['name'],
			"description": game_data['short_description'],
			"rating": possible_rating,
			"release_date": dateutil.parser.parse(game_data['release_date']['date']).strftime("%Y-%m-%d"),
			"price": Decimal(game_data['price_overview']['initial']) / 100,
			"genres": genre_ids,
			"requirements": game_data['pc_requirements']['minimum'],
			"image": game_data['header_image'],
			"success": game_dict[str(id)]['success']
		}

		return parsed_game_data
	
	def get_popular_steam_games():
		game_list = []
		pks = Game.objects.filter(client_visibility=True).values_list('pk', flat=True)
		random_pks = sample(list(pks), 3)
		for random_pk in random_pks:
			game_list.append(Game.objects.get(pk=random_pk))
		return game_list
	    
