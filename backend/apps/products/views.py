import os
import uuid
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.utils import timezone
from rest_framework import status, permissions, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Category, Product, Coupon
from .serializers import CategorySerializer, ProductSerializer, CouponSerializer
from apps.accounts.permissions import IsAdminUser

class CategoryListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    def get(self, request):
        categories = Category.objects.all().order_by('name')
        serializer = CategorySerializer(categories, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = CategorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CategoryDetailView(APIView):
    permission_classes = [IsAdminUser]

    def put(self, request, id):
        category = get_object_or_404(Category, id=id)
        serializer = CategorySerializer(category, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, id):
        category = get_object_or_404(Category, id=id)
        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class ProductListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    def get(self, request):
        queryset = Product.objects.all()

        # Filters
        search = request.query_params.get('search')
        category_slug = request.query_params.get('category')
        brand = request.query_params.get('brand')
        rating = request.query_params.get('rating')
        min_price = request.query_params.get('minPrice')
        max_price = request.query_params.get('maxPrice')
        sort = request.query_params.get('sort', 'newest')

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | 
                Q(description__icontains=search) | 
                Q(brand__icontains=search)
            )

        if category_slug:
            queryset = queryset.filter(category__slug__iexact=category_slug)

        if brand:
            queryset = queryset.filter(brand__iexact=brand)

        if rating:
            try:
                queryset = queryset.filter(rating__gte=float(rating))
            except ValueError:
                pass

        if min_price:
            try:
                queryset = queryset.filter(price__gte=float(min_price))
            except ValueError:
                pass

        if max_price:
            try:
                queryset = queryset.filter(price__lte=float(max_price))
            except ValueError:
                pass

        # Sort
        if sort == 'price-low-high':
            queryset = queryset.order_by('price')
        elif sort == 'price-high-low':
            queryset = queryset.order_by('-price')
        elif sort == 'rating':
            queryset = queryset.order_by('-rating')
        else: # newest
            queryset = queryset.order_by('-created_at')

        # Pagination
        try:
            page = int(request.query_params.get('page', 1))
            limit = int(request.query_params.get('limit', 12))
        except ValueError:
            page = 1
            limit = 12

        total = queryset.count()
        total_pages = max(1, (total + limit - 1) // limit)
        start = (page - 1) * limit
        end = page * limit
        paginated_queryset = queryset[start:end]

        serializer = ProductSerializer(paginated_queryset, many=True)

        return Response({
            'products': serializer.data,
            'pagination': {
                'total': total,
                'page': page,
                'limit': limit,
                'totalPages': total_pages
            }
        }, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ProductDetailView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    def get(self, request, id):
        product = get_object_or_404(Product, id=id)
        serializer = ProductSerializer(product)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, id):
        product = get_object_or_404(Product, id=id)
        serializer = ProductSerializer(product, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, id):
        product = get_object_or_404(Product, id=id)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class CouponListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    def get(self, request):
        coupons = Coupon.objects.all().order_by('code')
        serializer = CouponSerializer(coupons, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = CouponSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CouponDeleteView(APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, code):
        coupon = get_object_or_404(Coupon, code=code.upper())
        coupon.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class CouponValidateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = request.data.get('code')
        if not code:
            return Response({'error': 'Coupon code is required'}, status=status.HTTP_400_BAD_REQUEST)

        coupon = Coupon.objects.filter(code__iexact=code).first()
        if not coupon:
            return Response({'error': 'Invalid coupon code'}, status=status.HTTP_404_NOT_FOUND)

        if not coupon.active:
            return Response({'error': 'This coupon is inactive'}, status=status.HTTP_400_BAD_REQUEST)

        if coupon.expiry_date < timezone.now():
            return Response({'error': 'This coupon has expired'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = CouponSerializer(coupon)
        return Response(serializer.data, status=status.HTTP_200_OK)

class ImageUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [permissions.AllowAny] # Allow uploads during checkout/reviews if needed, or restrict to auth

    def post(self, request, *args, **kwargs):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)

        # Create media directory if not exists
        from django.conf import settings
        os.makedirs(settings.MEDIA_ROOT, exist_ok=True)

        filename = f"{uuid.uuid4()}_{file_obj.name}"
        filepath = os.path.join(settings.MEDIA_ROOT, filename)
        
        with open(filepath, 'wb+') as destination:
            for chunk in file_obj.chunks():
                destination.write(chunk)

        # Build serving URL
        # Request host is accessible to build full url, or we can use absolute path from root
        # e.g., /media/filename
        file_url = f"/media/{filename}"
        return Response({'url': file_url}, status=status.HTTP_201_CREATED)
