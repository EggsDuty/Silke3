from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    username = models.CharField(max_length=20)
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    email = models.EmailField(unique=True)
    country = models.CharField(max_length=50, blank=True)
    created_at = models.DateField(auto_now=True)
    address = models.CharField(max_length=50, blank=True)
    post_code = models.CharField(max_length=15, blank=True)
    phone_number = models.CharField(max_length=15, blank=True)

    role = models.CharField(max_length=20)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def is_developer(self):
        #return hasattr(self, 'developer')
        return self.role == "developer"
    
    def is_client(self):
        #return hasattr(self, 'client')
        return self.role == "client"
    
    def __str__(self):
        return f"{self.email}"