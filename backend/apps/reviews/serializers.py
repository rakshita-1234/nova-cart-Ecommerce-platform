from rest_framework import serializers
from .models import Review

class ReviewSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product.id', read_only=True)
    userId = serializers.CharField(source='user.id', read_only=True, default='anonymous')
    userName = serializers.CharField(source='user_name')
    date = serializers.DateTimeField(source='created_at', format="%Y-%m-%dT%H:%M:%S.%fZ", read_only=True)

    class Meta:
        model = Review
        fields = ('id', 'productId', 'userId', 'userName', 'rating', 'comment', 'date')
