from rest_framework import serializers
from .models import Cart, CartItem

class CartItemSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product.id', read_only=True)
    name = serializers.CharField(source='product.name', read_only=True)
    price = serializers.FloatField(source='product.price', read_only=True)
    maxStock = serializers.IntegerField(source='product.stock', read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ('id', 'productId', 'name', 'price', 'quantity', 'color', 'size', 'image', 'maxStock')

    def get_image(self, obj):
        if obj.product.images and len(obj.product.images) > 0:
            return obj.product.images[0]
        return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    userId = serializers.CharField(source='user.id', read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'userId', 'items')
