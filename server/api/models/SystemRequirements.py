from django.db import models
from .OperatingSystem import OperatingSystem
from django.core.validators import MaxValueValidator

class DiskType(models.TextChoices):
    SSD = "SSD"
    HDD = "HDD"
    SSHD = "SSHD"
    NVMESSD = "NVMe SSD"

class SystemRequirements(models.Model):
    processor = models.CharField(max_length=75, blank=True)
    RAM = models.IntegerField(validators=[MaxValueValidator(999)], blank=True, null=True)
    graphics_card = models.CharField(max_length=75, blank=True)
    storage = models.IntegerField(validators=[MaxValueValidator(999999)], blank=True, null=True)
    disk_type = models.CharField(max_length=10, choices=DiskType.choices, default=DiskType.SSD)
    operating_system = models.ManyToManyField(OperatingSystem, blank=True)

