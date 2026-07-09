from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    ProfileView,
    AddressCreateView,
    AddressDeleteView,
    UserListView,
    UserRoleUpdateView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('profile/address/', AddressCreateView.as_view(), name='address-create'),
    path('profile/address/<str:id>/', AddressDeleteView.as_view(), name='address-delete'),
    path('users/', UserListView.as_view(), name='user-list'),
    path('users/<str:id>/role/', UserRoleUpdateView.as_view(), name='user-role-update'),
]
