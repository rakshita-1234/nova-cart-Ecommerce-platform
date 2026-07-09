from rest_framework import serializers
from .models import Category, Product, Coupon

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'image', 'icon')

class ProductSerializer(serializers.ModelSerializer):
    category = serializers.CharField() # Map category field to category slug string
    originalPrice = serializers.FloatField(source='original_price', required=False, allow_null=True)
    discountPercentage = serializers.FloatField(source='discount_percentage', required=False, allow_null=True)
    reviewCount = serializers.IntegerField(source='review_count', read_only=True)
    isNew = serializers.BooleanField(source='is_new', required=False, default=True)
    createdAt = serializers.DateTimeField(source='created_at', format="%Y-%m-%dT%H:%M:%S.%fZ", read_only=True)
    price = serializers.FloatField()

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'description', 'price', 'originalPrice', 'discountPercentage',
            'category', 'brand', 'rating', 'reviewCount', 'images', 'colors', 'sizes',
            'specifications', 'stock', 'featured', 'isNew', 'deal', 'createdAt'
        )

    def to_representation(self, instance):
        repr_data = super().to_representation(instance)
        # category should just be the category slug string
        repr_data['category'] = instance.category.slug if instance.category else ""
        return repr_data

    def to_internal_value(self, data):
        internal = super().to_internal_value(data)
        category_slug_or_id = data.get('category')
        if category_slug_or_id:
            try:
                # Find by slug, name or id
                category_obj = Category.objects.filter(slug=category_slug_or_id).first()
                if not category_obj:
                    category_obj = Category.objects.filter(id=category_slug_or_id).first()
                if not category_obj:
                    # Create one on-the-fly to be extremely robust!
                    category_obj = Category.objects.create(
                        id=f"cat-{category_slug_or_id}",
                        name=category_slug_or_id.replace('-', ' ').title(),
                        slug=category_slug_or_id,
                        image="",
                        icon="Layers"
                    )
                internal['category'] = category_obj
            except Exception:
                internal['category'] = None
        else:
            internal['category'] = None
        return internal

class CouponSerializer(serializers.ModelSerializer):
    discountType = serializers.CharField(source='discount_type')
    expiryDate = serializers.DateTimeField(source='expiry_date', format="%Y-%m-%dT%H:%M:%S.%fZ")

    class Meta:
        model = Coupon
        fields = ('code', 'discountType', 'value', 'expiryDate', 'active')
