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

	if (data["validation_type"] == "steam"):
		if (len(data["data"]) <= 10): 
			return Response({"valid": True})
		return Response({"valid": False})
	
	if (data["validation_type"] == "manual"):
		game = data["data"]
		if (len(game["name"]) > 100): 
			return Response({"valid": False})
		if (len(re.sub(r"\.", "", str(game["price"]))) > 7): 
			return Response({"valid": False})
		if("system_requirements" in game):
			if (len(game["system_requirements"]["processor"]) > 75): 
				return Response({"valid": False})
			if (len(str(game["system_requirements"]["RAM"])) > 3): 
				return Response({"valid": False})
			if (len(game["system_requirements"]["graphics_card"]) > 75): 
				return Response({"valid": False})
			if (len(str(game["system_requirements"]["storage"])) > 6): 
				return Response({"valid": False})
		return Response({"valid": True})