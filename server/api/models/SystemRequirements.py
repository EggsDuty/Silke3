from django.db import models
from .OperatingSystem import OperatingSystem

class DiskType(models.TextChoices):
    SSD = "SSD"
    HDD = "HDD"
    SSHD = "SSHD"
    NVMESSD = "NVMe SSD"

class SystemRequirements(models.Model):
    processor = models.CharField(max_length=75)
    RAM = models.IntegerField()
    graphics_card = models.CharField(max_length=75)
    storage = models.IntegerField()
    disk_type = models.CharField(max_length=10, choices=DiskType.choices, default=DiskType.SSD)
    operating_system = models.ManyToManyField(OperatingSystem, blank=True)

