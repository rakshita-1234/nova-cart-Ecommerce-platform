from django.urls import path
from .views import (
    GetCartView,
    AddToCartView,
    UpdateCartItemView,
    RemoveCartItemView,
    ClearCartView
)

urlpatterns = [
    path('', GetCartView.as_view(), name='cart-get'),
    path('add/', AddToCartView.as_view(), name='cart-add'),
    path('update/', UpdateCartItemView.as_view(), name='cart-update'),
    path('remove/<str:cart_item_id>/', RemoveCartItemView.as_view(), name='cart-remove'),
    path('clear/', ClearCartView.as_view(), name='cart-clear'),
]
