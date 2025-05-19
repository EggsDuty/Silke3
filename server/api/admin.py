from django.contrib import admin
from api import models

# Register your models here.

admin.site.register(models.Game)
admin.site.register(models.Client)
admin.site.register(models.Developer)
admin.site.register(models.Genre)
admin.site.register(models.Cart)
admin.site.register(models.OperatingSystem)
admin.site.register(models.SystemRequirements)
admin.site.register(models.Order)
admin.site.register(models.Wallet)
admin.site.register(models.WalletTransaction)
admin.site.register(models.User)