from django.db import models

class OperatingSystemChoices(models.TextChoices):
    WINDOWS = "Windows"
    LINUX = "Linux"
    MACOS = "Mac OS"

class OperatingSystem(models.Model):
    name = models.CharField(max_length=100, choices=OperatingSystemChoices.choices, default=OperatingSystemChoices.WINDOWS)
    version = models.CharField(max_length=50)