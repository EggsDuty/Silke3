from rest_framework import serializers

from api.models import Genre, Game, User, Client, Developer, OperatingSystem, SystemRequirements, Cart

class SystemRequirementsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemRequirements
        fields = (
            'processor',
            'RAM',
            'graphics_card',
            'storage',
        )    

from api.models import Genre, Game, User, Client, Developer, OperatingSystem, SystemRequirements, Cart, Order, Wallet, WalletTransaction
    
class GameSerializer(serializers.ModelSerializer):
    genres = serializers.SlugRelatedField(
        read_only=True,
        many=True,
        slug_field = 'name'
    )

    class Meta:
        model = Game
        fields = (
            'id',
            'name',
            'description',
            'rating',
            'release_date',
            'price',
            'client_visibility',
            'steam_id',
            'genres',
            'developer',
            'image',
        )

    extra_kwargs = {
        'id': {'read_only': True},
    }

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Price must be positive."
            )
        return value
    

class GameCreateSerializer(serializers.ModelSerializer):
    genres = serializers.PrimaryKeyRelatedField(
        queryset = Genre.objects.all(),
        many=True,
        required=False,
        allow_null = True
    )
    system_requirements = SystemRequirementsSerializer(required=False)

    class Meta:
        model = Game
        fields = (
            'id',
            'name',
            'description',
            'rating',
            'release_date',
            'price',
            'client_visibility',
            'steam_id',
            'genres',
            'system_requirements',
            'developer',
        )

    extra_kwargs = {
        'id': {'read_only': True},
    }

    def create(self, validated_data):
        genre_list = validated_data.pop('genres', [])
        sys_req_data = validated_data.pop('system_requirements', None)

        game = Game.objects.create(**validated_data)

        if genre_list:
            game.genres.set(genre_list)

        if sys_req_data:
            sys_req = SystemRequirements.objects.create(**sys_req_data)
            game.system_requirements = sys_req
            game.save()

        return game
    
    def update(self, instance, validated_data):
        genre_list = validated_data.pop('genres', None)
        sys_req_data = validated_data.pop('system_requirements', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if genre_list is not None:
            instance.genres.set(genre_list)

        if sys_req_data:
            if instance.system_requirements:
                for attr, value in sys_req_data.items():
                    setattr(instance.system_requirements, attr, value)
                instance.system_requirements.save()
            else:
                sys_req = SystemRequirements.objects.create(**sys_req_data)
                instance.system_requirements = sys_req
        else:
            instance.system_requirements = None

        instance.save()
        return instance


    
class GameSerializerLimited(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = ('id', 'name', 'image', 'price')
        
        extra_kwargs = {
            'id': {'read_only': True},
        }
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'password',
            'first_name',
            'last_name',
            'email',
            'country',
            'created_at',
            'address',
            'post_code',
            'phone_number',
            'role'
        )
        extra_kwargs = {
            'password': {'write_only': True},
            'id': {'read_only': True}
        }

    def create(self, validated_data):
        user = User.objects.create(
            username=validated_data['username'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            email=validated_data['email'],
            country=validated_data.get('country', ''),
            address=validated_data.get('address', ''),
            post_code=validated_data.get('post_code', ''),
            phone_number=validated_data.get('phone_number', ''),
            role=validated_data.get('role', ''),
        )

        user.set_password(validated_data['password'])
        user.save()

        return user

class DeveloperSerializer(serializers.ModelSerializer):
    class Meta:
        model = Developer
        fields = (
            'developer_name',
            'description',
            'country_established',
            'established_at',
            'user',
        )
        extra_kwargs = {
            'user': {'write_only': True},
        }

class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = (
            'steam_code',
            'user',
        )
        extra_kwargs = {
            'user': {'write_only': True},
        }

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
            'role',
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
            'role',
            'client'
        )

class NestedGameSerializer(serializers.ModelSerializer):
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
        )

class DeveloperWithGamesSerializer(serializers.ModelSerializer):
    games = NestedGameSerializer(read_only=True, many=True)

    class Meta:
        model = Developer
        fields = (
            'developer_name',
            'description',
            'country_established',
            'established_at',
            'games',
        )

class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = (
            'id',
            'name',
        )

class OperatingSystemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OperatingSystem
        fields = (
            'id',
            'name',
            'version',
        )

class CartSerializer(serializers.ModelSerializer):
    games = NestedGameSerializer(read_only=True, many=True)

    class Meta:
        model = Cart 
        fields = (
            'games',
        )

class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = (
            'address',
            'post_code',
            'phone_number',
            'sumbitted_at',
            'payed_for',
            'finished',
        )


class SystemRequirementsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemRequirements
        fields = (
            'id',
            'processor',
            'RAM',
            'graphics_card',
            'storage',
            'disk_type'
        )



class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = (
            'sum',
        )

class WalletTransacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WalletTransaction
        fields = (
            'sum',
            'date',
            'action',  
        )
