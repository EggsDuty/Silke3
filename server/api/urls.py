from silke3 import settings
from rest_framework.routers import DefaultRouter
from django.urls import path
from api import views
from django.conf.urls.static import static

router = DefaultRouter()

# Regular routes
urlpatterns = [
    path('developer/about/', views.DeveloperController.DeveloperOwnView.as_view()),
    path('developer/games/', views.DeveloperController.DeveloperOwnGames.as_view()),
    path('developer/info/', views.DeveloperController.DeveloperInfoView.as_view()),
    path('games/recommended/', views.GameRecommendationController.RecommendedGamesView.as_view()),
    path('games/recommended/more/', views.GameRecommendationController.MoreRecommendedGamesView.as_view()),
    path('games/isOwned/<int:game_id>', views.GameController.is_game_owned),
    path('client/games/', views.ProfileController.ClientOwnedGames.as_view()),
    path('developer/game/fieldValidation/', views.DeveloperController.check_if_mandatory_fields_are_filled),
    path('developer/game/inputLengthValidation/', views.DeveloperController.check_if_input_length_valid),
    path('client/playtime/<int:id>/', views.PlayerController.get_client_playtime),
    path('client/steamcode/', views.PlayerController.check_if_client_has_steam_code),
    path('game/<int:id>/online/', views.PlayerController.get_game_online_players),
    path('user/country/', views.PlayerController.get_client_native_country),

    path('steam/game/<int:id>/', views.SteamController.get_steam_game),
    path('steam/user/<str:code>/', views.SteamController.get_player_info),

    path('genres/', views.GameController.GenreView.as_view()),
    path('operatingSystems/', views.GameController.OperatingSystemsView.as_view()),
    path('checkout/fieldValidation/', views.CartController.check_if_mandatory_fields_are_filled),
    path('checkout/inputLengthValidation/', views.CartController.check_if_input_length_valid),
    path('checkout/retrieveOrderData/<int:id>', views.CartController.retrieve_order_data),
    path('checkout/buyAttempt/', views.CartController.check_if_enough_money),
    path('games/addToCart', views.CartController.put),

    path('wallet/create_checkout_session', views.WalletController.create_checkout_session),
    path('wallet/verify_payment', views.WalletController.verify_payment),
    path('wallet/validate_amount', views.WalletController.validate_amount),
    path('wallet_sum', views.WalletController.get_wallet_sum),
]


# Viewset routes
router.register('games', views.GameController.GameViewSet)
router.register('carts', views.CartController.CartViewSet)
router.register('displayGames', views.GameController.DisplayGameViewSet, basename="displayGames")
urlpatterns += router.urls