from concurrent.futures import ThreadPoolExecutor
from random import sample
from datetime import datetime
from dateutil.relativedelta import relativedelta

from django.db.models import Count, Q

from api.permissions import IsClient
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics

from api.serializers import GameSerializer
from api.models import Game, Genre, ClientGame
from api.boundaries import SteamService

def get_client_games(client):
    has_games = ClientGame.objects.filter(client=client).exists()
    game_list = []

    if not has_games:
        two_years_ago = datetime.now() - relativedelta(years=2)
        new_good_games = Game.objects.filter(client_visibility=True).filter(release_date__gt=two_years_ago).filter(rating__gt=70)[:15]
        game_list.extend(new_good_games)
    else:
        all_client_genres = set(client.games.values_list('genres__name', flat=True))
        if len(all_client_genres) < 3:
            matching_genre_games = Game.objects.filter(client_visibility=True).filter(
                genres__name__in=all_client_genres
            ).annotate(
                genre_match_count=Count('genres', filter=Q(genres__name__in=all_client_genres), distinct=True)
            ).order_by('-genre_match_count')
            game_list.extend(matching_genre_games)
        else:
            most_common_genres = Genre.objects.filter(
                games__in=client.games.all()
            ).annotate(
                game_count=Count('games')
            ).order_by('-game_count').values_list('name', flat=True)[:3]

            matching_genre_games = Game.objects.filter(client_visibility=True).filter(
                genres__name__in=most_common_genres
            ).annotate(
                genre_match_count=Count('genres', filter=Q(genres__name__in=most_common_genres), distinct=True)
            ).order_by('-genre_match_count')[:10]

            game_list.extend(matching_genre_games)

        most_purchased_games = Game.objects.filter(client_visibility=True).annotate(
            purchase_count=Count('clientgame')
        ).order_by('-purchase_count')[:2]
        
        half_year_ago = datetime.now() - relativedelta(months=6)
        recent_games = Game.objects.filter(client_visibility=True).filter(release_date__gt=half_year_ago)

        game_list.extend(most_purchased_games)
        game_list.extend(recent_games)

        return game_list
    
def remove_duplicates(arr):
    return set(arr)

class RecommendedGamesView(generics.ListAPIView):
    serializer_class = GameSerializer
    permission_classes = [IsAuthenticated&IsClient]

    def get_queryset(self):
        game_list = []

        with ThreadPoolExecutor(max_workers=2) as executor:
            future1 = executor.submit(SteamService.get_popular_steam_games)
            future2 = executor.submit(get_client_games, self.request.user.client)
            result1 = future1.result()
            result2 = future2.result()

        game_list.extend(result1)
        game_list.extend(result2)
        unique_games = remove_duplicates(game_list)

        if len(unique_games) < 5:
            games_needed = 5 - len(unique_games)
            one_year_ago = datetime.now() - relativedelta(years=1)
            pks = Game.objects.filter(release_date_gt=one_year_ago).values_list('pk', flat=True)
            random_pks = sample(list(pks), games_needed)
            for random_pk in random_pks:
                unique_games.add(Game.objects.get(pk=random_pk))

        return unique_games
    
class MoreRecommendedGamesView(generics.ListAPIView):
    serializer_class = GameSerializer
    permission_classes = [IsAuthenticated&IsClient]

    def get_queryset(self):
        client = self.request.user.client

        game_list = []
        all_client_genres = set(client.games.values_list('genres__name', flat=True))
        if len(all_client_genres) < 5:
            two_years_ago = datetime.now() - relativedelta(years=2)
            games = Game.objects.filter(client_visibility=True).filter(release_date__gt=two_years_ago)[:5]
            game_list.extend(games)
        else:
            top_three_genres = all_client_genres[:3]

            matching_genre_games = Game.objects.filter(client_visibility=True).filter(
                genres__name__in=top_three_genres
            ).annotate(
                genre_match_count=Count('genres', filter=Q(genres__name__in=top_three_genres), distinct=True)
            ).order_by('-genre_match_count')[:4]

            top_two_genres = all_client_genres[3:]

            most_purchased_game_with_genres = Game.objects.filter(client_visibility=True).filter(
                genres__name__in=top_two_genres
            ).annotate(
                purchase_count=Count('clientgame')
            ).order_by('-purchase_count').first()

            game_list.extend(matching_genre_games)
            game_list.extend(most_purchased_game_with_genres)

        good_games = Game.objects.filter(client_visibility=True).filter(rating__gt=70)[:4]
        game_list.extend(good_games)

        half_year_ago = datetime.now() - relativedelta(months=6)
        pks = Game.objects.filter(client_visibility=True).filter(release_date__gt=half_year_ago).values_list('pk', flat=True)
        random_pk = sample(list(pks), 1)
        game_list.append(Game.objects.get(pk=random_pk[0]))

        unique_games = remove_duplicates(game_list)
        return unique_games