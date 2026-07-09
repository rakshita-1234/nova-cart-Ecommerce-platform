from django.shortcuts import get_object_or_404
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer
from apps.products.models import Product
import hashlib

def get_or_create_user_cart(user):
    cart, created = Cart.objects.get_or_create(user=user)
    return cart

class GetCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = get_or_create_user_cart(request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)

class AddToCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_or_create_user_cart(request.user)
        product_id = request.data.get('productId')
        quantity = int(request.data.get('quantity', 1))
        color = request.data.get('color', '')
        size = request.data.get('size', '')

        if not product_id:
            return Response({'error': 'Product ID is required'}, status=status.HTTP_400_BAD_REQUEST)

        product = get_object_or_404(Product, id=product_id)
        
        # Unique cart item ID based on cart, product, color, and size
        raw_id = f"{cart.id}-{product.id}-{color}-{size}"
        cart_item_id = hashlib.md5(raw_id.encode('utf-8')).hexdigest()
        
        cart_item, created = CartItem.objects.get_or_create(
            id=cart_item_id,
            cart=cart,
            defaults={
                'product': product,
                'quantity': 0,
                'color': color,
                'size': size
            }
        )

        # Handle max stock limit
        new_qty = cart_item.quantity + quantity
        cart_item.quantity = min(product.stock, new_qty)
        cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

class UpdateCartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_or_create_user_cart(request.user)
        cart_item_id = request.data.get('cartItemId')
        quantity = request.data.get('quantity')

        if not cart_item_id or quantity is None:
            return Response({'error': 'Cart Item ID and quantity are required'}, status=status.HTTP_400_BAD_REQUEST)

        cart_item = get_object_or_404(CartItem, id=cart_item_id, cart=cart)
        quantity = int(quantity)

        if quantity <= 0:
            cart_item.delete()
        else:
            cart_item.quantity = min(cart_item.product.stock, quantity)
            cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

class RemoveCartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, cart_item_id):
        cart = get_or_create_user_cart(request.user)
        cart_item = get_object_or_404(CartItem, id=cart_item_id, cart=cart)
        cart_item.delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

class ClearCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_or_create_user_cart(request.user)
        CartItem.objects.filter(cart=cart).delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)
