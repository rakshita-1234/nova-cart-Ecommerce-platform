from rest_framework import serializers
from .models import Order, OrderItem
from apps.products.models import Product

class OrderItemSerializer(serializers.ModelSerializer):
    productId = serializers.CharField(source='product.id', required=False, allow_null=True)
    price = serializers.FloatField()

    class Meta:
        model = OrderItem
        fields = ('productId', 'name', 'price', 'quantity', 'color', 'size', 'image')

    def to_internal_value(self, data):
        internal = super().to_internal_value(data)
        pid = data.get('productId')
        if pid:
            try:
                internal['product'] = Product.objects.get(id=pid)
            except Product.DoesNotExist:
                internal['product'] = None
        return internal

class OrderSerializer(serializers.ModelSerializer):
    userId = serializers.CharField(source='user.id', read_only=True, default='anonymous')
    userName = serializers.CharField(source='user_name')
    userEmail = serializers.CharField(source='user_email')
    totalAmount = serializers.FloatField(source='total_amount')
    subtotal = serializers.FloatField()
    tax = serializers.FloatField()
    shippingFee = serializers.FloatField(source='shipping_fee')
    discountAmount = serializers.FloatField(source='discount_amount', required=False, default=0.0)
    couponCode = serializers.CharField(source='coupon_code', required=False, allow_blank=True, allow_null=True)
    shippingAddress = serializers.JSONField(source='shipping_address')
    paymentMethod = serializers.CharField(source='payment_method')
    paymentStatus = serializers.CharField(source='payment_status', required=False, default='pending')
    orderStatus = serializers.CharField(source='order_status', required=False, default='pending')
    createdAt = serializers.DateTimeField(source='created_at', format="%Y-%m-%dT%H:%M:%S.%fZ", read_only=True)
    items = OrderItemSerializer(source='items_list', many=True)

    class Meta:
        model = Order
        fields = (
            'id', 'userId', 'userName', 'userEmail', 'items', 'totalAmount', 'subtotal',
            'tax', 'shippingFee', 'discountAmount', 'couponCode', 'shippingAddress',
            'paymentMethod', 'paymentStatus', 'orderStatus', 'createdAt'
        )

    def create(self, validated_data):
        items_data = validated_data.pop('items_list')
        order = Order.objects.create(**validated_data)
        
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
            
            # Deduct stock of the product!
            product = item_data.get('product')
            if product:
                product.stock = max(0, product.stock - item_data['quantity'])
                product.save()

        return order
