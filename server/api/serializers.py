from rest_framework import serializers
from .models import Game
from .models import User, Client, Developer
    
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
    
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'country',
            'created_at',
            'address',
            'post_code',
            'phone_number'
        )



class DeveloperSerializer(serializers.ModelSerializer):
    class Meta:
        model = Developer
        fields = (
            'developer_name',
            'description',
            'country_established',
            'established_at',
        )

class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = (
            'steam_code',
        )

class UserWithDeveloperSerializer(serializers.ModelSerializer):
    developer = DeveloperSerializer(many=False)

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'country',
            'created_at',
            'address',
            'post_code',
            'phone_number',
            'developer'
        )

class UserWithClientSerializer(serializers.ModelSerializer):
    client = ClientSerializer(many=False)

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'country',
            'created_at',
            'address',
            'post_code',
            'phone_number',
            'client'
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