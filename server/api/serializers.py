from rest_framework import serializers
from .models import Game
from .models import Developer
    
class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = (
            'id',
            'name',
            'description',
            'release_date',
            'price',
            'client_visibility',
            'steam_id'
        )

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Price must be positive."
            )
        return value
    
class DeveloperDetailSerializer(serializers.ModelSerializer):
    games = GameSerializer(many=True)
    
    class Meta:
        model = Developer
        fields = (
            'developer_name',
            'description',
            'country_established',
            'established_at',
            'games'
        )

class GameCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = (
            'id',
            'name',
            'description',
            'release_date',
            'price',
            'client_visibility',
            'steam_id',
            'developer'
        )