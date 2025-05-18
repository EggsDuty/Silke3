from django.db import models
from .Wallet import Wallet

class Operation(models.TextChoices):
    PAYMENT = "Payment"
    ADD_MONEY = "Add Money"
    WITHDRAW = "Withdraw"

class WalletTransaction(models.Model):
    sum = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    date = models.DateField(auto_now=True)
    action = models.CharField(max_length=10, choices=Operation.choices, blank=True, null=True)

    wallet = models.ForeignKey(Wallet, on_delete=models.CASCADE, related_name='transactions')

    def __str__(self):
        return f"{self.sum} {self.date} {self.action}"
