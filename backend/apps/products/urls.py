from django.urls import path
from .views import (
    CategoryListCreateView,
    CategoryDetailView,
    ProductListCreateView,
    ProductDetailView,
    CouponListCreateView,
    CouponDeleteView,
    CouponValidateView,
    ImageUploadView
)

urlpatterns = [
    path('categories/', CategoryListCreateView.as_view(), name='category-list'),
    path('categories/<str:id>/', CategoryDetailView.as_view(), name='category-detail'),
    path('products/', ProductListCreateView.as_view(), name='product-list'),
    path('products/<str:id>/', ProductDetailView.as_view(), name='product-detail'),
    path('coupons/', CouponListCreateView.as_view(), name='coupon-list'),
    path('coupons/validate/', CouponValidateView.as_view(), name='coupon-validate'),
    path('coupons/<str:code>/', CouponDeleteView.as_view(), name='coupon-delete'),
    path('upload/', ImageUploadView.as_view(), name='image-upload'),
]
