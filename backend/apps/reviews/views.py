from django.shortcuts import get_object_or_404
from django.db.models import Avg
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Review
from .serializers import ReviewSerializer
from apps.products.models import Product

def update_product_rating_stats(product):
    """
    Recalculates product rating and review count based on reviews in the database.
    """
    reviews = Review.objects.filter(product=product)
    count = reviews.count()
    if count > 0:
        avg_rating = reviews.aggregate(Avg('rating'))['rating__avg']
        product.rating = round(float(avg_rating), 2)
        product.review_count = count
    else:
        product.rating = 5.0
        product.review_count = 0
    product.save()

class ProductReviewListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticatedOrReadOnly()]

    def get(self, request, product_id):
        reviews = Review.objects.filter(product_id=product_id).order_by('-created_at')
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        serializer = ReviewSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user if request.user.is_authenticated else None
            user_name = request.data.get('userName', 'Verified Customer')
            
            review = serializer.save(
                product=product,
                user=user,
                user_name=user_name
            )
            update_product_rating_stats(product)
            
            # Re-serialize to get exact structure
            return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ReviewDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request, id):
        review = get_object_or_404(Review, id=id)
        # Check permissions: owner or admin
        if review.user != request.user and request.user.role != 'admin':
            return Response({'error': 'You do not have permission to edit this review'}, status=status.HTTP_403_FORBIDDEN)

        serializer = ReviewSerializer(review, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            update_product_rating_stats(review.product)
            return Response(ReviewSerializer(review).data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, id):
        review = get_object_or_404(Review, id=id)
        # Check permissions: owner or admin
        if review.user != request.user and request.user.role != 'admin':
            return Response({'error': 'You do not have permission to delete this review'}, status=status.HTTP_403_FORBIDDEN)

        product = review.product
        review.delete()
        update_product_rating_stats(product)
        return Response(status=status.HTTP_204_NO_CONTENT)
