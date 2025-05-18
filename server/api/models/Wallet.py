from django.db import models
from .User import User
from .WalletTransaction import WalletTransaction

class Wallet(models.Model):
    sum = models.DecimalField(max_digits=7, decimal_places=2, default = 0)

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='wallet')
    
    def __str__(self):
        return f"{self.sum}"