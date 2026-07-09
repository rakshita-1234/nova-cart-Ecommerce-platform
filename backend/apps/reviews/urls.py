from django.urls import path
from .views import ProductReviewListCreateView, ReviewDetailView

urlpatterns = [
    path('products/<str:product_id>/reviews/', ProductReviewListCreateView.as_view(), name='product-reviews'),
    path('reviews/<str:id>/', ReviewDetailView.as_view(), name='review-detail'),
]
