import uuid
from django.db import models
from django.contrib.auth import get_user_model
from apps.products.models import Product

User = get_user_model()

def generate_uuid():
    return str(uuid.uuid4())

class Cart(models.Model):
    id = models.CharField(primary_key=True, default=generate_uuid, max_length=100)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart of {self.user.email}"

class CartItem(models.Model):
    id = models.CharField(primary_key=True, max_length=150) # productId-color-size
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    color = models.CharField(max_length=50, blank=True, null=True)
    size = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"{self.quantity} x {self.product.name} in {self.cart}"
