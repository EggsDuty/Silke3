from django.db import models
from .User import User

class Developer(models.Model):
    #class Meta:
        #verbose_name = "Developer"
        #verbose_name_plural = "Developers"

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="developer", primary_key=True)
    developer_name = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    country_established = models.CharField(max_length=50, blank=True)
    established_at = models.DateField()

    def __str__(self):
        return f"{self.developer_name}"