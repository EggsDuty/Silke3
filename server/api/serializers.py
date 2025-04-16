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
            'steam_id',
            'developer'
        )

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Price must be positive."
            )
        return value
    
class DeveloperSerializer(serializers.ModelSerializer):
    class Meta:
        model = Developer
        fields = (
            'developer_name',
            'description',
            'country_established',
            'established_at',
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