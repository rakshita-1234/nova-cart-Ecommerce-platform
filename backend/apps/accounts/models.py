import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager

def generate_uuid():
    return str(uuid.uuid4())

class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        extra_fields.setdefault('username', email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        return self.create_user(email, password, **extra_fields)

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('customer', 'Customer'),
    )
    
    id = models.CharField(primary_key=True, default=generate_uuid, max_length=100)
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=255)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    avatar = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    username = models.CharField(max_length=150, unique=True, blank=True, null=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    def __str__(self):
        return f"{self.name} ({self.email})"

class Address(models.Model):
    id = models.CharField(primary_key=True, default=generate_uuid, max_length=100)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='addresses_list')
    name = models.CharField(max_length=255)
    street = models.CharField(max_length=255)
    city = models.CharField(max_length=255)
    state = models.CharField(max_length=255)
    postal_code = models.CharField(max_length=50)
    country = models.CharField(max_length=255)
    phone = models.CharField(max_length=50)
    is_default = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name} - {self.street}, {self.city}"
