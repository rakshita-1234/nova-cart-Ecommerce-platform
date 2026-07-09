from django.shortcuts import get_object_or_404
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Order, OrderItem
from .serializers import OrderSerializer
from apps.accounts.permissions import IsAdminUser

class OrderListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()] # Allow guest order creation if needed, we associate user inside

    def get(self, request):
        user = request.user
        user_id_param = request.query_params.get('userId')

        if user.role == 'admin':
            if user_id_param:
                orders = Order.objects.filter(user_id=user_id_param).order_by('-created_at')
            else:
                orders = Order.objects.all().order_by('-created_at')
        else:
            orders = Order.objects.filter(user=user).order_by('-created_at')

        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        user = request.user if request.user.is_authenticated else None
        serializer = OrderSerializer(data=request.data)
        if serializer.is_valid():
            order = serializer.save(user=user)
            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class OrderDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, id):
        order = get_object_or_404(Order, id=id)
        if request.user.role != 'admin' and order.user != request.user:
            return Response({'error': 'You do not have permission to view this order'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = OrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)

class OrderStatusUpdateView(APIView):
    permission_classes = [IsAdminUser]

    def put(self, request, id):
        order = get_object_or_404(Order, id=id)
        order_status = request.data.get('orderStatus')
        payment_status = request.data.get('paymentStatus')

        if order_status:
            if order_status in ['pending', 'processing', 'shipped', 'delivered']:
                order.order_status = order_status
            else:
                return Response({'error': 'Invalid order status'}, status=status.HTTP_400_BAD_REQUEST)

        if payment_status:
            if payment_status in ['pending', 'paid', 'failed']:
                order.payment_status = payment_status
            else:
                return Response({'error': 'Invalid payment status'}, status=status.HTTP_400_BAD_REQUEST)

        order.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)
