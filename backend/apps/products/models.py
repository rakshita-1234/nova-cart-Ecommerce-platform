import uuid
from django.db import models

def generate_uuid():
    return str(uuid.uuid4())

class Category(models.Model):
    id = models.CharField(primary_key=True, default=generate_uuid, max_length=100)
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(blank=True, null=True)
    image = models.TextField(blank=True, null=True)
    icon = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return self.name

class Product(models.Model):
    id = models.CharField(primary_key=True, default=generate_uuid, max_length=100)
    name = models.CharField(max_length=255)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='products')
    brand = models.CharField(max_length=255)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=5.00)
    review_count = models.IntegerField(default=0)
    images = models.JSONField(default=list) # List of image URLs
    colors = models.JSONField(default=list, blank=True, null=True) # List of color strings
    sizes = models.JSONField(default=list, blank=True, null=True) # List of size strings
    specifications = models.JSONField(default=dict, blank=True, null=True) # Key-Value dict
    stock = models.IntegerField(default=0)
    featured = models.BooleanField(default=False)
    is_new = models.BooleanField(default=True)
    deal = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Coupon(models.Model):
    DISCOUNT_TYPES = (
        ('percentage', 'Percentage'),
        ('fixed', 'Fixed Amount'),
    )
    code = models.CharField(primary_key=True, max_length=50)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPES, default='percentage')
    value = models.DecimalField(max_digits=10, decimal_places=2)
    expiry_date = models.DateTimeField()
    active = models.BooleanField(default=True)

    def __str__(self):
        return self.code
