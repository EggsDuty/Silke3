from django.db import models

class User(models.Model):
    username = models.CharField(max_length=20)
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    email = models.EmailField()
    country = models.CharField(max_length=50, blank=True)
    created_at = models.DateField(auto_now=True)
    address = models.CharField(max_length=50, blank=True)
    post_code = models.CharField(max_length=15, blank=True)
    phone_number = models.CharField(max_length=15, blank=True)