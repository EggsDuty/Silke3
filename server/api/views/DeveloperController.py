import re
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.exceptions import PermissionDenied, ParseError
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework import viewsets, generics, mixins, status
from django.shortcuts import get_object_or_404

from api.serializers import DeveloperSerializer, GameSerializer, DeveloperWithGamesSerializer
from api.models import Developer, Game
from api.permissions import IsDeveloper
    
class DeveloperOwnView(generics.RetrieveAPIView):
	serializer_class = DeveloperSerializer
	permission_classes = [IsAuthenticated&(IsDeveloper|IsAdminUser)]

	def get_object(self):
		return get_object_or_404(Developer, user=self.request.user)
    
class DeveloperOwnGames(generics.ListAPIView):
	serializer_class = GameSerializer
	permission_classes = [IsAuthenticated&(IsDeveloper|IsAdminUser)]

	def get_queryset(self):
		return self.request.user.developer.games
    
class DeveloperInfoView(generics.RetrieveAPIView):
	serializer_class = DeveloperWithGamesSerializer
	permission_classes = [IsAuthenticated&(IsDeveloper|IsAdminUser)]

	def get_object(self):
		return get_object_or_404(Developer, user=self.request.user)
    
@api_view(["POST"])
def check_if_mandatory_fields_are_filled(request):
	data = request.data

	if (data["validation_type"] == "steam"):
		if (data["data"] != ""): 
			return Response({"valid": True})
		return Response({"valid": False})

	if (data["validation_type"] == "manual"):
		game = data["data"]
		if (game["name"] == "" or game["release_date"] == ""): 
			return Response({"valid": False})
		return Response({"valid": True})

@api_view(["POST"])
def check_if_input_length_valid(request):
	data = request.data
	validation_type = data.get("validation_type")

	if validation_type == "steam":
		code = data.get("data", "")
		if len(code) <= 10: 
			return Response({"valid": True})
		return Response({"valid": False})
	
	if validation_type == "manual":
		game = data.get("data", {})
		if len(str(game.get("name", ""))) > 100:
			return Response({"valid": False})
        
		price_str = re.sub(r"\.", "", str(game.get("price", "")))
		if len(price_str) > 7:
			return Response({"valid": False})

		reqs = game.get("system_requirements", {})
		if len(str(reqs.get("processor", ""))) > 75:
			return Response({"valid": False})
		if len(str(reqs.get("RAM", ""))) > 3:
			return Response({"valid": False})
		if len(str(reqs.get("graphics_card", ""))) > 75:
			return Response({"valid": False})
		if len(str(reqs.get("storage", ""))) > 6:
			return Response({"valid": False})

		return Response({"valid": True})