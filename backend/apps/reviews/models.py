import uuid
from django.db import models
from apps.products.models import Product
from django.contrib.auth import get_user_model

User = get_user_model()

def generate_uuid():
    return str(uuid.uuid4())

class Review(models.Model):
    id = models.CharField(primary_key=True, default=generate_uuid, max_length=100)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='reviews')
    user_name = models.CharField(max_length=255)
    rating = models.IntegerField()
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review on {self.product.name} by {self.user_name}"
